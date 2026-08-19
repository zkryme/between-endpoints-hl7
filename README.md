# @between-endpoints/hl7

Open-source, privacy-first **HL7 v2** tooling for healthcare interoperability.

This is the **only** canonical HL7 implementation for [Between Endpoints](https://github.com/zkryme/between-endpoints). The production website is a **separate private repository** and is **not** open source.

```text
HL7
 ↓
Browser (or local Node)
 ↓
This library
```

Message content stays in-process. This package does not send HL7 to a server, log drain, analytics product, or AI API.

## Features

- Parse HL7 v2 using MSH-defined delimiters (do not assume `|^~\&`)
- Correct MSH field indexing (`MSH-1` field separator, `MSH-2` encoding characters)
- Path syntax: `PID-3`, `PID-3.1`, `PID-3[2].1`, `MSH-10`
- HL7-aware diff, field extraction, multi-message / batch analysis
- De-identification helpers and synthetic test message generation
- Local NPI checksum and likely-NPI detection in common provider fields
- **Not included:** CMS NPPES HTTP, news, branding, Supabase

## Install (workspace)

The Between Endpoints site consumes this package as:

```json
"@between-endpoints/hl7": "file:../between-endpoints-hl7"
```

This package is workspace-compatible for a future npm publish. **Do not publish to npm until that is an explicit decision.**

## Development

```bash
pnpm install
pnpm test
pnpm typecheck
pnpm lint
pnpm build
```

Synthetic fixtures only. Never commit real patient data.

## License

[MIT](LICENSE)
