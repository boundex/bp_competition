# Binary Perps competition dashboard

The visible dashboard uses mock scenarios by default. The production MongoDB data source is
implemented server-side and is available through a local-only preview switch.

During local development, open `/?source=database` to preview canary data. This switch is ignored
by production builds.

Required environment variables when the production data source is enabled:

```text
DATABASE_URI=...
COMPETITION_STARTS_AT=<ISO timestamp>
COMPETITION_ENDS_AT=<ISO timestamp>
```

Optional source configuration:

```text
DATABASE_NAME=radfi
WHICH_FIRST_COLLECTION=which_firsts
COMPETITION_ID=binary-perps-trading-competition
COMPETITION_TITLE=Binary Perps Trading Competition
```
