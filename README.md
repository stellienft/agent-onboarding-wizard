# Agent Onboarding Questionnaire

Multi-step wizard for onboarding clients to AI agent services. Generates a detailed technical setup plan and sends it via email.

## Environment Variables

Set these in Vercel dashboard:

| Variable | Description |
|----------|-------------|
| `RESEND_API_KEY` | Your Resend API key for sending emails |
| `OWNER_EMAIL` | Where submission notifications are sent (default: 0xstellie@stellio.studio) |

## Stack

- Vite + React + TypeScript
- Tailwind CSS v4
- Framer Motion
- Resend (email)

## Development

```bash
npm install
npm run dev
```

## Deploy

```bash
vercel
```
