# Agent Onboarding Questionnaire

Multi-step wizard for onboarding clients to AI agent services. Generates a detailed technical setup plan and sends it via email.

<<<<<<< HEAD
## Environment Variables

Set these in Vercel dashboard:

| Variable | Description |
|----------|-------------|
| `RESEND_API_KEY` | Your Resend API key for sending emails |
| `OWNER_EMAIL` | Where submission notifications are sent (default: 0xstellie@stellio.studio) |
=======
## Deploy to Netlify

1. Go to **https://app.netlify.com/start** and connect your GitHub account
2. Select or search for `stellienft/agent-onboarding-wizard`
3. Set environment variables:
   | Variable | Description |
   |----------|-------------|
   | `RESEND_API_KEY` | Your Resend API key (get at https://resend.com/api-keys) |
   | `OWNER_EMAIL` | Where submission notifications are sent |
4. Click **Deploy site**

Auto-deploys on every `git push`.
>>>>>>> 150e08b (refactor: netlify deployment ready - functions + spa redirects)

## Stack

- Vite + React + TypeScript
- Tailwind CSS v4
- Framer Motion
<<<<<<< HEAD
=======
- Netlify Functions
>>>>>>> 150e08b (refactor: netlify deployment ready - functions + spa redirects)
- Resend (email)

## Development

```bash
npm install
npm run dev
```

<<<<<<< HEAD
## Deploy

```bash
vercel
=======
For local Netlify function testing:
```bash
npm install -g netlify-cli
netlify dev
>>>>>>> 150e08b (refactor: netlify deployment ready - functions + spa redirects)
```
