# ScamShield AI
**Live demo:** https://scamshield-ai.emaanbibi.workers.dev

A scam risk analyzer for suspicious SMS messages, emails, social media DMs, and URLs. Paste content, get an instant risk score (0–100), the warning signs that were detected, an explanation, and recommended next steps. Every analysis is saved locally so you can search and review it later.

## Features

- **Scam analysis** for four content types: SMS, email, social media, and URLs
- **Risk scoring** with Low / Medium / High levels based on weighted detection rules (urgency tactics, credential requests, irreversible payment methods, prize bait, brand impersonation, shortened links, raw-IP links, lookalike and high-abuse domains, off-platform requests)
- **Results dashboard** with score meter, warning signs, explanation, and recommended actions
- **One-click demo examples** (bank SMS, PayPal email, suspicious URL, safe link)
- **History** stored in the browser (`localStorage`) with search, type and risk filters, delete, and clear all
- **Responsive UI** that works on mobile, tablet, and desktop

## Tech Stack

TanStack Start / Router, React 19, TypeScript, Tailwind CSS v4, shadcn/ui (Radix), Vite, Vitest

## Getting Started

Requires Node.js 20 or later.

```bash
npm install
npm run dev
```

Open the URL printed in the terminal (usually http://localhost:5173).

## Scripts

| Command           | Description                  |
| ----------------- | ---------------------------- |
| `npm run dev`     | Start the development server |
| `npm run build`   | Create a production build    |
| `npm run preview` | Preview the production build |
| `npm test`        | Run the test suite           |
| `npm run lint`    | Lint the code                |

## Usage

1. Choose a message type (SMS, Email, Social Media, or URL).
2. Paste the suspicious content, or click a sample under **Try a sample**.
3. Click **Analyze Risk** to see the score, warning signs, and recommended actions.
4. Open **History** to search, filter, review, or delete past analyses.

## Project Structure

```
src/
  components/   Analyzer form, results dashboard, history list, risk badge, UI primitives
  lib/          Analysis engine, history/localStorage helpers, shared types
  routes/       Analyzer ("/") and History ("/history") pages
  test/         Unit and routing tests
```

## Disclaimer

ScamShield AI uses a local rule-based engine. Results are guidance only and are not a guarantee that content is safe or malicious. Nothing you enter leaves your browser.
