# Coaching archive

The owner-only journal is `/coaching-journal`. It uses the master session. Football uses its own PIN/session and cannot open the journal or certificate API.

Original certificate PDFs and their catalogue live in the **private** Vercel Blob store `glen-coaching-certificates`, connected to this project. They must never be committed to this public repository or placed in `public/`. Vercel supplies `BLOB_READ_WRITE_TOKEN` to the server. Do not expose it through a public environment variable.

The catalogue is `coaching/catalog.json`. Each certificate has an ID, title, category, completion date, expiry date or null, expiry explanation, description, private pathname, original byte count and SHA-256 checksum. Completion/expiry details come from the original PDF. The awareness course's expiry is derived from its printed three-year validity period.

The API `/api/coaching-certificate?id=…` checks the master session before reading storage and accepts only IDs in `src/server/coaching-archive.mjs`. It streams the PDF with private/no-store headers. Add `download=1` to download the original. No direct private storage URLs or credentials are returned to the browser.

To add a certificate, privately upload the unchanged original, check its SHA-256 against the uploaded bytes, append its accurate metadata to the private catalogue and add its ID to the server allowlist. Keep old originals. Confirm anonymous users and Football sessions are rejected, and verify both viewing and downloading as admin. Keep a separate downloaded backup of the originals.

Shared Football access uses `FOOTBALL_PIN` and `FOOTBALL_SESSION_SECRET`, configured independently in Vercel. The Wednesday results check is a Codex automation attached to the owning chat; it rechecks all weeks in the active block and does not modify the source spreadsheet.
