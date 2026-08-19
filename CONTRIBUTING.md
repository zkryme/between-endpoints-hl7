# Contributing to @between-endpoints/hl7

This is the **open-source HL7 tooling** used by Between Endpoints. The production website is a separate private repository and is not MIT-licensed.

## Principles

- Process HL7 in-process (browser or local Node). Never add network I/O for message content.
- Use **synthetic fixtures only**. Never commit real patient data or production messages.
- Keep the library UI-free except for the optional demo playground.
- Do not add news, branding, Supabase, RSS, or NPPES HTTP clients to this package. Local NPI checksum and HL7 NPI *detection* belong here; CMS lookups do not.

## Development

Prerequisites: Node.js 20.9+ and [pnpm](https://pnpm.io).

```bash
pnpm install
pnpm test
pnpm typecheck
pnpm lint
pnpm build
```

Optional demo:

```bash
pnpm --filter demo dev
```

## Pull requests

1. Branch from `main`.
2. Add unit tests for parser, path, diff, extract, de-identify, generate, and NPI helper changes.
3. Run lint, typecheck, tests, and build.

## License

Contributions are accepted under the MIT License (see [LICENSE](LICENSE)).
