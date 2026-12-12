<div align="center">

# 🛡️ ShipGuard

**ShipGuard checks your homepage’s security headers and cookie settings, recommends fixes, and shows what changed between deployments.**

**Live demo · [shipguard-audit.vercel.app ↗](https://shipguard-audit.vercel.app/)**

[![Open ShipGuard](https://img.shields.io/badge/Open_ShipGuard-63efd0?style=for-the-badge&logo=vercel&logoColor=07141b)](https://shipguard-audit.vercel.app/)
[![Node.js](https://img.shields.io/badge/Node.js-24-17232c?style=for-the-badge&logo=nodedotjs)](https://nodejs.org/)

[Try a review](#try-a-review) · [Run locally](#run-locally) · [Deploy](#deploy)

</div>

ShipGuard helps developers turn web security settings into a concrete checklist before launch. Each report separates what the homepage actually returned from questions that require a look at the code. You can compare reports after a deployment, export your findings, or copy a review prompt into your coding assistant.

| 11 homepage checks | 30 review topics | 15 launch tasks |
| --- | --- | --- |
| HTTPS, browser policies and cookie attributes | Focused prompts for reviewing your own project | Separate progress for every saved domain |

## Try a review

Open **[shipguard-audit.vercel.app](https://shipguard-audit.vercel.app/)** and select **View sample report** for a fictional example. No website request is needed for the sample.

To see how a configuration change appears in a project, try this offline exercise after the app loads.

1. Open **Projects → Add project** and enter `studio.example`.
2. Choose **Save pasted headers** and paste the first line below.
3. Return to **Project history** and save a second report using the second line alone.

```http
Referrer-Policy: unsafe-url
Referrer-Policy: no-referrer
```

The comparison shows **Referrer-Policy · Review → Observed**. A deployment review should still confirm that the chosen policy fits the product.

For a live review, enter a domain you own or have permission to review. Confirm the HTTPS homepage shown in the dialog. If it redirects, check the final domain before starting another review.

## Reading a report

| Label | Meaning | Next step |
| --- | --- | --- |
| **Review** | A setting is absent from the live response or differs from the suggested baseline. | Check the recommendation against your use case. |
| **Observed** | A setting matches a rule in the checker. | Confirm it works on the relevant routes. |
| **Unknown** | The response or pasted input lacks enough evidence. | Review the setting directly in your app. |
| **Partial** | A homepage observation relates to a broader topic. | Use the full topic prompt to review the implementation. |

The 11 checks cover HTTPS, HSTS, Content Security Policy, MIME sniffing protection, framing restrictions, referrer policy, permissions policy, cross-origin sharing, and the Secure, HttpOnly and SameSite cookie attributes. Pasted headers omit the HTTPS connection check.

**Scope matters.** A homepage cannot establish whether a user can read another account’s data, whether payments are verified, or whether database permissions are correct. The 30 topics include manual review prompts for these cases. No score or status certifies an application as secure.

## How it works

```mermaid
flowchart TD
    A["Authorized domain"] --> B["Validate HTTPS homepage"]
    B --> C["Read one response without following redirects"]
    C --> D["Evaluate configuration rules"]
    E["Pasted headers in browser"] --> D
    D --> F["Report and recommendations"]
    F --> G["Compare project history"]
    F --> H["Export or copy a review prompt"]
```

- **Live checks** send the domain to a Vercel Function. It accepts standard HTTPS homepages, resolves IPv4 addresses, rejects reserved destinations and connects to a validated address. It does not forward visitor credentials or inspect page content.
- **Local reviews** process pasted headers in the browser. Remove tokens and cookie values before pasting. The checker uses cookie attributes only.
- **Project history** keeps the latest 25 reports per project in browser storage. Clearing site data removes saved history. Export important reports using **Download report** or **Print / PDF**.
- **AI prompts** are copied to the clipboard. ShipGuard does not submit your project to an AI service.

## Run locally

Use Node.js 24. The application uses built-in Node modules and browser APIs. No database, package installation or API keys are required.

```bash
npm test
npm run dev
```

Open [localhost:3000](http://localhost:3000). The tests use simulated responses and cover request authorization, destination checks, cookie redaction, redirects and blocked responses.

## Project guide

| Path | Purpose |
| --- | --- |
| [public/app.js](public/app.js) | Scanner, report views and checklists |
| [public/workspace.js](public/workspace.js) | Projects, comparisons and exports |
| [public/policy.js](public/policy.js) | Shared configuration rules |
| [public/data.js](public/data.js) | Audit prompts and launch tasks |
| [api/review.js](api/review.js) | Vercel request handler and per-instance usage limits |
| [lib/transport.js](lib/transport.js) | Address validation and HTTPS transport |
| [lib/review.js](lib/review.js) | Request validation and response handling |
| [test.mjs](test.mjs) | Offline regression tests |

## Deploy

Import the repository into Vercel from the project root. Use the **Other** framework preset, Node.js 24 and the **public** output directory. Keep the API folder at the repository root. The deployment settings and response headers are in [vercel.json](vercel.json).

For a larger rollout, add domain ownership verification and shared rate limiting. The current permission checkbox is self-attestation, and the in-memory request limit applies to individual function instances. IPv6-only sites and authenticated pages require a local header review.

## Contributing

For a new check, include a fictional response fixture, the expected status, a clear recommendation and a case where the rule should return **Unknown**. Run `npm test` before opening a pull request. Keep real domains, session cookies and credentials out of bug reports.
