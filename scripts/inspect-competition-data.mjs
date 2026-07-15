import process from "node:process";
import { MongoClient } from "mongodb";

process.loadEnvFile(".env.local");

const uri = process.env.DATABASE_URI;
if (!uri) {
  throw new Error("DATABASE_URI is missing from .env.local.");
}

const client = new MongoClient(uri, {
  maxPoolSize: 1,
  readPreference: "secondaryPreferred",
  serverSelectionTimeoutMS: 10_000,
});

let inspectionStage = "connect";

async function count(collection, filter) {
  return collection.countDocuments(filter, { maxTimeMS: 10_000 });
}

async function inspect() {
  await client.connect();

  const database = client.db();
  inspectionStage = "discover_collection";
  const collectionCandidates = (
    await database
      .listCollections({ name: { $regex: "which.*first", $options: "i" } }, { nameOnly: true })
      .toArray()
  )
    .map(({ name }) => name)
    .sort();
  const collectionName = collectionCandidates.includes("which_first")
    ? "which_first"
    : collectionCandidates.includes("which_firsts")
      ? "which_firsts"
      : null;

  if (!collectionName) {
    throw new Error("No Which First collection was found.");
  }

  const bets = database.collection(collectionName);
  inspectionStage = "aggregate_states";
  const stateCounts = await bets
    .aggregate(
      [
        { $group: { _id: "$state", count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ],
      { maxTimeMS: 10_000 },
    )
    .toArray();

  inspectionStage = "aggregate_participants";
  const accountWalletSummary = await bets
    .aggregate(
      [
        {
          $group: {
            _id: "$accountId",
            wallets: { $addToSet: "$evmAddress" },
          },
        },
        {
          $group: {
            _id: null,
            accountCount: { $sum: 1 },
            accountsWithMultipleWallets: {
              $sum: { $cond: [{ $gt: [{ $size: "$wallets" }, 1] }, 1, 0] },
            },
          },
        },
        { $project: { _id: 0 } },
      ],
      { maxTimeMS: 10_000 },
    )
    .next();

  inspectionStage = "inspect_actuals_shape";
  const actualsShape = await bets
    .aggregate(
      [
        { $match: { actuals: { $type: "object" } } },
        { $project: { fields: { $objectToArray: "$actuals" } } },
        { $unwind: "$fields" },
        {
          $group: {
            _id: { name: "$fields.k", type: { $type: "$fields.v" } },
            count: { $sum: 1 },
          },
        },
        { $sort: { "_id.name": 1, "_id.type": 1 } },
      ],
      { maxTimeMS: 10_000 },
    )
    .toArray();

  inspectionStage = "compare_proceeds";
  const proceedsComparison = await bets
    .aggregate(
      [
        {
          $match: {
            "actuals.netProceeds": { $exists: true, $ne: null },
            "actuals.finalProceeds": { $exists: true, $ne: null },
          },
        },
        {
          $project: {
            state: 1,
            resolvedAt: 1,
            net: {
              $convert: { input: "$actuals.netProceeds", to: "decimal", onError: null },
            },
            final: {
              $convert: { input: "$actuals.finalProceeds", to: "decimal", onError: null },
            },
            fees: {
              $convert: {
                input: { $ifNull: ["$actuals.feesPaid", "0"] },
                to: "decimal",
                onError: null,
              },
            },
            funding: {
              $convert: {
                input: { $ifNull: ["$actuals.fundingPaid", "0"] },
                to: "decimal",
                onError: null,
              },
            },
          },
        },
        { $match: { net: { $ne: null }, final: { $ne: null }, fees: { $ne: null }, funding: { $ne: null } } },
        {
          $group: {
            _id: "$state",
            documents: { $sum: 1 },
            netEqualsFinal: { $sum: { $cond: [{ $eq: ["$net", "$final"] }, 1, 0] } },
            netEqualsFinalMinusFees: {
              $sum: { $cond: [{ $eq: ["$net", { $subtract: ["$final", "$fees"] }] }, 1, 0] },
            },
            netEqualsFinalMinusFeesAndFunding: {
              $sum: {
                $cond: [
                  { $eq: ["$net", { $subtract: [{ $subtract: ["$final", "$fees"] }, "$funding"] }] },
                  1,
                  0,
                ],
              },
            },
            earliestResolvedAt: { $min: "$resolvedAt" },
            latestResolvedAt: { $max: "$resolvedAt" },
          },
        },
        { $sort: { _id: 1 } },
      ],
      { maxTimeMS: 10_000 },
    )
    .toArray();

  inspectionStage = "count_fields";
  const report = {
    connection: "ok",
    database: database.databaseName,
    collection: collectionName,
    totalDocuments: await count(bets, {}),
    stateCounts: Object.fromEntries(
      stateCounts.map(({ _id, count: stateCount }) => [String(_id), stateCount]),
    ),
    fieldCoverage: {
      resolvedAt: await count(bets, { resolvedAt: { $type: "date" } }),
      netProceeds: await count(bets, { "actuals.netProceeds": { $exists: true, $ne: null } }),
      finalProceeds: await count(bets, { "actuals.finalProceeds": { $exists: true, $ne: null } }),
      scoredWins: await count(bets, {
        state: "won",
        resolvedAt: { $type: "date" },
        "actuals.netProceeds": { $exists: true, $ne: null },
      }),
    },
    participantShape: accountWalletSummary ?? {
      accountCount: 0,
      accountsWithMultipleWallets: 0,
    },
    actualsShape: actualsShape.map(({ _id, count: fieldCount }) => ({
      field: _id.name,
      type: _id.type,
      count: fieldCount,
    })),
    proceedsComparison: proceedsComparison.map(({ _id, ...comparison }) => ({
      state: String(_id),
      ...comparison,
    })),
  };

  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
}

try {
  await inspect();
} catch (error) {
  const category = {
    name: error instanceof Error ? error.name : "UnknownError",
    code:
      typeof error === "object" && error !== null && "code" in error
        ? String(error.code)
        : null,
    codeName:
      typeof error === "object" && error !== null && "codeName" in error
        ? String(error.codeName)
        : null,
  };
  process.stderr.write(
    `Competition data inspection failed at ${inspectionStage}: ${JSON.stringify(category)}\n`,
  );
  process.exitCode = 1;
} finally {
  await client.close();
}
