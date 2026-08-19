# Security Policy

## What this repository is

`@between-endpoints/hl7` is an open-source, browser-local HL7 v2 toolkit. Message content is intended to stay on the client. Do not contribute code that uploads HL7, extracted fields, or patient-identifying values to a server, log drain, analytics product, or third-party API.

## Reporting a vulnerability

Email security reports privately. Do not open a public GitHub issue for vulnerabilities.

Until a dedicated security inbox is configured, use GitHub Security Advisories on this repository:

https://github.com/zkryme/between-endpoints-hl7/security/advisories/new

Please include:

- A description of the issue
- Steps to reproduce
- Impact (especially anything that could leak message content)

We will acknowledge reports as soon as practical and work on a fix before any public disclosure.

## Out of scope for this repo

The Between Endpoints website, news system, NPPES proxy, and commercial features live in a **separate private repository**. Do not send website secrets, production HL7, or patient data here.
