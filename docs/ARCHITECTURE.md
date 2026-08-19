# Architecture

`@between-endpoints/hl7` is a TypeScript library. It has no network stack for message content.

```text
HL7 text
  → detect delimiters from MSH
  → tokenize segments / fields / repetitions / components / subcomponents
  → typed message
  → paths, diff, extract, batch, de-identify, generate, local NPI helpers
```

The Between Endpoints **website** (private) imports this package and must not reimplement it.

See the root [README.md](../README.md).
