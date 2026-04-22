import { VercelRequest, VercelResponse } from '@vercel/node';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY || '');

const OWNER_EMAIL = process.env.OWNER_EMAIL || '0xstellie@stellio.studio';

function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;',
  };
  return text.replace(/[&<>"']/g, (c) => map[c] || c);
}

function arrayToList(arr?: string[] | string): string {
  if (!arr) return '—';
  const list = Array.isArray(arr) ? arr : [arr];
  if (list.length === 0) return '—';
  return `<ul>${list.map(x => `<li>${escapeHtml(String(x))}</li>`).join('')}</ul>`;
}

function generateEmailBody(data: any): { html: string; text: string } {
  const { aboutYou, purposes, toneTools, plan, planMarkdown } = data;

  const purposesStr = (purposes || []).join(', ');

  let html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1a2e; background: #f1f5f9; padding: 20px; }
    .container { max-width: 700px; margin: 0 auto; background: #ffffff; border-radius: 16px; padding: 40px; }
    h1 { font-size: 28px; margin-bottom: 8px; }
    .subtitle { color: #64748b; margin-bottom: 32px; }
    h2 { font-size: 20px; margin-top: 32px; margin-bottom: 12px; border-bottom: 2px solid #6366f1; padding-bottom: 8px; }
    table { width: 100%; border-collapse: collapse; margin: 16px 0; }
    th, td { padding: 10px 12px; text-align: left; border-bottom: 1px solid #e2e8f0; }
    th { background: #f8fafc; font-weight: 600; width: 35%; }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; margin: 2px; }
    .badge-primary { background: #e0e7ff; color: #4f46e5; }
    .badge-secondary { background: #f1f5f9; color: #475569; }
    .highlight { background: #f0fdf4; border: 1px solid #bbf7d0; padding: 16px; border-radius: 12px; margin: 20px 0; }
    .agent-card { background: #f8fafc; border: 1px solid #e2e8f0; padding: 16px; border-radius: 12px; margin: 12px 0; }
    .agent-card h3 { margin: 0 0 8px 0; font-size: 16px; }
    .agent-card p { margin: 0; color: #475569; font-size: 14px; }
    .section-divider { border-top: 1px dashed #cbd5e1; margin: 32px 0; }
    pre { background: #0f172a; color: #e2e8f0; padding: 16px; border-radius: 8px; overflow-x: auto; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <h1>🤖 New Agent Onboarding</h1>
    <p class="subtitle"><strong>${escapeHtml(aboutYou.businessName || 'Unknown')}</strong> just completed the agent onboarding questionnaire.</p>

    <div class="highlight">
      <strong>Selected agents:</strong><br/>
      ${purposes.map((p: string) => `<span class="badge badge-primary">${escapeHtml(p.replace('_', ' '))}</span>`).join('')}
    </div>

    <h2>📋 Business Details</h2>
    <table>
      <tr><th>Business Name</th><td>${escapeHtml(aboutYou.businessName || '—')}</td></tr>
      <tr><th>Industry</th><td>${escapeHtml(aboutYou.industry || '—')}</td></tr>
      <tr><th>Team Size</th><td>${escapeHtml(aboutYou.teamSize || '—')}</td></tr>
      <tr><th>Email</th><td>${escapeHtml(aboutYou.email || '—')}</td></tr>
      <tr><th>Website</th><td>${escapeHtml(aboutYou.website || '—')}</td></tr>
      <tr><th>Phone</th><td>${escapeHtml(aboutYou.phone || '—')}</td></tr>
      <tr><th>Timezone</th><td>${escapeHtml(aboutYou.timezone || 'UTC')}</td></tr>
    </table>

    <h2>⚙️ Configuration</h2>
    <table>
      <tr><th>Tone</th><td>${escapeHtml(toneTools.tone || '—')}</td></tr>
      <tr><th>Tool Stack</th><td>${(toneTools.toolsSelected || []).map((t: string) => `<span class="badge badge-secondary">${escapeHtml(t)}</span>`).join('')}</td></tr>
      <tr><th>Notifications</th><td>${escapeHtml(toneTools.notificationFrequency || '—')} via ${(toneTools.notificationChannels || []).join(', ')}</td></tr>
    </table>

    <h2>👤 Generated Agent Team</h2>
    ${(plan.personas || []).map((p: any) => `
    <div class="agent-card">
      <h3>${escapeHtml(p.name)} — ${escapeHtml(p.role)}</h3>
      <p>${escapeHtml(p.description)}</p>
    </div>
    `).join('')}

    <div class="section-divider"></div>

    <h2>📄 Full Setup Plan (Markdown)</h2>
    <p style="color:#64748b; font-size: 14px;">The complete technical setup plan is attached or shown below:</p>
    <pre>${escapeHtml(planMarkdown || 'No plan generated')}</pre>

  </div>
</body>
</html>`;

  const text = `New Agent Onboarding

Business: ${aboutYou.businessName || 'Unknown'} (${aboutYou.industry || 'N/A'})
Team Size: ${aboutYou.teamSize || 'N/A'}
Email: ${aboutYou.email || 'N/A'}
Website: ${aboutYou.website || 'N/A'}
Timezone: ${aboutYou.timezone || 'UTC'}

Selected Purposes: ${purposesStr}

Tone: ${toneTools.tone || 'N/A'}
Tools: ${(toneTools.toolsSelected || []).join(', ') || 'N/A'}
Notifications: ${toneTools.notificationFrequency || 'N/A'} via ${(toneTools.notificationChannels || []).join(', ') || 'N/A'}

--- FULL PLAN ---

${planMarkdown || 'No plan generated'}
`;

  return { html, text };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'RESEND_API_KEY not configured' });
  }

  try {
    const { aboutYou, planMarkdown } = req.body;
    const { html, text } = generateEmailBody(req.body);

    // Email to owner
    await resend.emails.send({
      from: 'Agent Onboarding <onboarding@stellio.studio>',
      to: [OWNER_EMAIL],
      subject: `🤖 New Agent Team: ${aboutYou?.businessName || 'Unknown Business'}`,
      html,
      text,
    });

    // Email to the client if email provided
    if (aboutYou?.email?.includes('@')) {
      const clientHtml = html.replace('New Agent Onboarding', 'Your AI Team is Ready').replace('just completed the agent onboarding questionnaire.', '— here is your full setup plan.');
      await resend.emails.send({
        from: 'Stellio Agents <onboarding@stellio.studio>',
        to: [aboutYou.email],
        subject: `Your AI Agent Setup Plan — ${aboutYou.businessName || 'Your Business'}`,
        html: clientHtml,
        text,
      });
    }

    return res.status(200).json({ success: true });
  } catch (err: any) {
    console.error('Submission error:', err);
    return res.status(500).json({ error: err.message || 'Failed to process submission' });
  }
}
