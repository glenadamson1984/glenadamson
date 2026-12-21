# Private Growth record

The private workspace lives at https://growth.glenadamson.co.uk/ with a shortcut in the portfolio admin area. The old /growth route redirects there. Cookies are host-only, so sign in on the Growth host. It requires both the
existing admin session and an independent Growth password. Health data is read
only on the server, after both sessions are verified. The JSON export uses the
same checks. Responses are private/no-store and excluded from indexing.

## Runtime configuration

Set only in the hosting provider's secret environment store, never Git or
`NEXT_PUBLIC_*` variables:

- `GROWTH_PASSWORD_HASH`: `scrypt:<16-byte hex salt>:<64-byte hex digest>`.
- `GROWTH_SESSION_SECRET`: independent random secret of at least 32 characters.
- `GROWTH_RECORD_JSON`: version-1 record JSON. This is private health information.

The existing admin PIN is not sufficient to open Growth. Growth has no default
password or signing secret. Its signed HttpOnly/SameSite session lasts 30 minutes.
The UI hides the record on expiry and provides an explicit lock action. Login
has same-origin checks, bounded body size and per-instance failure throttling;
the latter is not a distributed brute-force control, so use a strong randomly
generated password (not a PIN). Rotating the password hash or signing secret
invalidates existing Growth sessions.

Private local imports, backups and generated credentials belong in `.private/`
or `.env.local`, both ignored. Do not attach them to a PR, public issue, build
artifact or preview with weaker authentication. Production health records are
scoped to production; use synthetic fixtures for preview deployments.

## Updating the record

This first version is a read-only server-backed snapshot, consistent across
devices. Download the owner-only JSON export for a private backup. To update,
edit a private copy, preserve measurement provenance and correction history,
update `GROWTH_RECORD_JSON`, and redeploy. No browser-only edits are silently
saved. A database-backed editing workflow can be added separately.

The version-1 structure contains `person`, `summary`, `treatment`, `measurements`,
`tests`, `timeline`, `family`, `methods`, `projection`, `studies`, `studyNotes`,
`discussion`, `questions`, `corrections` and `sources`. Approximate measurements
may carry `plotAge`; an estimate must never be changed to measured without a
source. Method rows include a classification, formula and limitations.

Larger snapshots can be stored in the same secret as a JSON envelope. Use
Node's `gzipSync` from `node:zlib` in a private script to produce the value
`JSON.stringify({encoding: 'gzip-base64', data: gzipSync(Buffer.from(JSON.stringify(record), 'utf8')).toString('base64')})`.
The server accepts either representation after authentication and limits the
decompressed record to 1 MiB. Compression offers no confidentiality. Protect
the encoded value as carefully as the original. Keep the private source JSON
and verify the authenticated export against it after deployment.

## Chart interpretation

Adult endpoints, family references and cohort comparisons are distinct.
Future annual heights are explicitly supplied illustrative paths, not generated
from an adult-height formula. No probability band, guaranteed growth spurt,
treatment-effect estimate or finishing age is inferred by the code. The clinical
record and medical decisions remain with the family and their endocrinologist.

The optional `boneScenarios` panel compares four assumptions for skeletal
maturation over one year at a shared height gain. The record supplies the
reference percentages, baseline measurements, labels and source links.
Check that every scenario falls within the supplied table. The slider changes
only the local display. The final milestone has no assigned age.

## Verification

Run `npm test`, the targeted ESLint check and `npm run build`. Verify anonymous,
master-only, expired and forged sessions cannot retrieve health data through
HTML, the Next data route or `/api/growth-record`. Search `.next/static` for a
private fixture marker to check it was not bundled. Use synthetic data in tests.
