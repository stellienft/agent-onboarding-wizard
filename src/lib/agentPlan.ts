import type { Purpose } from './questions';

export interface AboutYou {
  businessName: string;
  industry: string;
  teamSize: string;
  website: string;
  email: string;
  phone?: string;
  timezone: string;
}

export interface ToneToolsPermissions {
  tone: string;
  toolsSelected: string[];
  notificationFrequency: string;
  notificationChannels: string[];
  permissions: Record<string, boolean>;
}

export interface AgentPlan {
  summary: string;
  personas: PersonaSpec[];
  skills: SkillSpec[];
  tools: ToolSpec[];
  permissions: PermissionSpec[];
  setupSteps: SetupStep[];
}

interface PersonaSpec {
  name: string;
  role: string;
  purpose: Purpose;
  description: string;
  responsibilities: string[];
  tone: string;
  exampleInteractions: string[];
}

interface SkillSpec {
  name: string;
  purpose: Purpose;
  description: string;
  capabilities: string[];
  triggers: string[];
}

interface ToolSpec {
  name: string;
  purpose: Purpose;
  category: string;
  description: string;
  setupNotes: string;
}

interface PermissionSpec {
  name: string;
  description: string;
  accessLevel: 'read' | 'write' | 'admin';
}

interface SetupStep {
  step: number;
  title: string;
  instructions: string[];
  estimatedTime: string;
}

const PURPOSE_EMOJI: Record<Purpose, string> = {
  leads: '🎯',
  scheduling: '📅',
  proposals: '📝',
  invoicing: '💰',
  client_comms: '💬',
  content: '✍️',
  reviews: '⭐',
  reporting: '📊',
};

const TONE_DESCRIPTIONS: Record<string, string> = {
  formal: 'Conservative, polite, and structured. Uses full sentences, avoids contractions, and maintains professional distance.',
  friendly: 'Warm, approachable, and personable. Uses contractions, asks rhetorical questions, and builds rapport quickly.',
  casual: 'Relaxed and conversational. Emojis, short sentences, and a laid-back vibe.',
  persuasive: 'Confident, benefit-driven, and action-oriented. Uses strong verbs and creates urgency.',
  consultative: 'Inquisitive, educational, and advisory. Asks diagnostic questions and provides recommendations.',
};

export function generateAgentPlan(
  purposes: Purpose[],
  aboutYou: AboutYou,
  topicAnswers: Record<string, Record<string, string | string[]>>,
  toneTools: ToneToolsPermissions
): AgentPlan {
  const personas: PersonaSpec[] = purposes.map((purpose) => {
    const section = topicAnswers[purpose] || {};
    return buildPersona(purpose, section, toneTools.tone);
  });

  const skills: SkillSpec[] = purposes.map((purpose) => {
    const section = topicAnswers[purpose] || {};
    return buildSkill(purpose, section);
  });

  const tools: ToolSpec[] = purposes.flatMap((purpose) => {
    const section = topicAnswers[purpose] || {};
    return buildTools(purpose, section);
  });

  const permissions: PermissionSpec[] = buildPermissions(toneTools, purposes);

  const setupSteps = buildSetupSteps(purposes, tools);

  const summary = `**${aboutYou.businessName}** requires a **${purposes.length}-agent team** covering: ${purposes.map(p => `${PURPOSE_EMOJI[p]} **${p.replace('_', ' ')}**`).join(', ')}.\n\n` +
    `Business context: ${aboutYou.industry}, team of ${aboutYou.teamSize}, based in ${aboutYou.timezone}.\n\n` +
    `Tone profile: **${toneTools.tone}** — ${TONE_DESCRIPTIONS[toneTools.tone] || 'Custom tone selected.'}`;

  return {
    summary,
    personas,
    skills,
    tools: [...tools, ...getStackTools(toneTools.toolsSelected)],
    permissions,
    setupSteps,
  };
}

function buildPersona(purpose: Purpose, _answers: Record<string, string | string[]>, tone: string): PersonaSpec {
  const ps: Record<Purpose, Omit<PersonaSpec, 'purpose' | 'tone'>> = {
    leads: {
      name: 'LeadTracker',
      role: 'Lead Qualification Specialist',
      description: 'Qualifies inbound leads, scores them by value, and routes hot opportunities to the team.',
      responsibilities: [
        'Review every new lead against qualification criteria',
        'Score leads using budget, timeline, and fit data',
        'Route qualified leads to the appropriate team member',
        'Send personalised first-response messages',
        'Update CRM with lead status and notes',
      ],
      exampleInteractions: [
        'Welcome message to new inquiry with discovery questions',
        'Follow-up sequence for unresponsive leads after 3/7/14 days',
        'Notification to team when high-value lead qualifies',
      ],
    },
    scheduling: {
      name: 'CalHandler',
      role: 'Scheduling Coordinator',
      description: 'Manages calendar, books meetings, sends reminders, and handles rescheduling.',
      responsibilities: [
        'Read calendar availability in real-time',
        'Send booking links and confirmations to prospects',
        'Send reminder emails 24h and 1h before meetings',
        'Handle rescheduling requests gracefully',
        'Block travel/admin time to protect schedule',
      ],
      exampleInteractions: [
        '"Thank you for your interest! Here are 3 times that work this week..."',
        '"Reminder: Your strategy session is tomorrow at 2pm EST"',
        '"I see the original time no longer works. How about these alternatives?"',
      ],
    },
    proposals: {
      name: 'QuoteForge',
      role: 'Proposal & Quoting Specialist',
      description: 'Drafts, personalises, and tracks proposals from template to signed deal.',
      responsibilities: [
        'Pull template for the project type requested',
        'Personalise copy with client name, scope, and branding',
        'Calculate pricing and present as fixed/hourly structure chosen',
        'Send proposal and track opens/clicks/replies',
        'Schedule follow-up sequence for unsigned proposals',
      ],
      exampleInteractions: [
        '"Based on your project brief, here is a tailored proposal..."',
        '"Your proposal was viewed 3 times — any questions?"',
        '"The package we discussed is expiring soon. Lock in your rate now."',
      ],
    },
    invoicing: {
      name: 'BillCast',
      role: 'Revenue Operations Agent',
      description: 'Generates invoices, tracks payments, and manages overdue collection.',
      responsibilities: [
        'Create invoices from completed milestones or time entries',
        'Send invoices via client-preferred channel (email/Stripe/etc)',
        'Record payment receipt and mark invoice paid',
        'Send payment reminders at 7/14/30 days overdue',
        'Escalate persistent non-payment to stakeholder',
      ],
      exampleInteractions: [
        '"Your invoice #0042 is ready. [Pay Now]"',
        '"Friendly reminder: Invoice #0042 ($2,400) is due in 3 days."',
        '"We noticed the outstanding balance — how can we help resolve this?"',
      ],
    },
    client_comms: {
      name: 'CommBridge',
      role: 'Client Relationship Manager',
      description: 'Handles client messaging across channels, maintains context, and routes escalations.',
      responsibilities: [
        'Monitor all incoming client communication channels',
        'Respond to standard inquiries within SLA timeframes',
        'Summarise long threads and extract action items',
        'Route escalation triggers to the right team member',
        'Send proactive weekly/monthly project updates',
      ],
      exampleInteractions: [
        '"Quick update: Your landing page is 80% complete. QA starts Thursday."',
        '"I have flagged your scope change request for review and will reply by EOD."',
        '"Here is a summary of all open items and next steps for this week."',
      ],
    },
    content: {
      name: 'NarrativeAI',
      role: 'Content Producer',
      description: 'Creates, edits, schedules, and distributes content across channels.',
      responsibilities: [
        'Draft content based on brand voice guidelines and topic briefs',
        'Optimise copy for each platform (LinkedIn, X, blog, etc)',
        'Schedule posts via buffer / native schedulers',
        'Repurpose long-form content into short-form snippets',
        'Track engagement metrics and iterate on format',
      ],
      exampleInteractions: [
        '"5 pricing mistakes every freelancer makes (and how to fix them)" carousel draft',
        '"Your April newsletter is scheduled for Tuesday 9am. Preview attached."',
        '"This blog post outperformed by 3x. Here are 4 follow-up ideas."',
      ],
    },
    reviews: {
      name: 'PraiseLoop',
      role: 'Reputation & Social Proof Manager',
      description: 'Collects reviews, handles negative feedback, and distributes testimonials.',
      responsibilities: [
        'Request reviews at optimal post-project timing',
        'Monitor review platforms for new ratings',
        'Thank positive reviewers publicly where appropriate',
        'Flag negative reviews for empathetic response drafting',
        'Extract and format testimonials for proposals/website',
      ],
      exampleInteractions: [
        '"Your project just wrapped — would you mind sharing your experience? [Review link]"',
        '"Thank you so much for the kind words! It was great working with you."',
        '"I am sorry your experience did not meet expectations. Let us make this right."',
      ],
    },
    reporting: {
      name: 'PulseCheck',
      role: 'Business Intelligence Analyst',
      description: 'Aggregates data, generates reports, and delivers KPI dashboards.',
      responsibilities: [
        'Pull data from connected CRM, accounting, and project tools',
        'Calculate key metrics and spot trends week-over-week',
        'Generate formatted reports in preferred format',
        'Send scheduled report digests to stakeholders',
        'Flag anomalies or concerning trends for review',
      ],
      exampleInteractions: [
        '"Monthly snapshot: $42k revenue (+12%), 8 new leads, 2 proposals pending."',
        '"Alert: Lead conversion dropped 15% this week vs last. Reviewing cause..."',
        '"Q1 wrap-up report with YoY comparison is ready. Dashboard link attached."',
      ],
    },
  };

  const base = ps[purpose];
  return {
    ...base,
    purpose,
    tone,
  };
}

function buildSkill(purpose: Purpose, _answers: Record<string, string | string[]>): SkillSpec {
  const skills: Record<Purpose, Omit<SkillSpec, 'purpose'>> = {
    leads: {
      name: 'Lead Qualification Engine',
      description: 'Parses lead data, applies scoring rubric, and routes to appropriate stakeholder.',
      capabilities: [
        'Multi-source lead ingestion (forms, chat, email, social)',
        'Dynamic scoring based on budget, timeline, and fit',
        'Automatic enrichment from LinkedIn/company domains',
        'Smart routing rules by geography or project type',
      ],
      triggers: [
        'New form submission on website',
        'Inbound email to hello@ or sales@ address',
        'LinkedIn connection request with valid profile',
        'Ad campaign click followed by page engagement',
      ],
    },
    scheduling: {
      name: 'Calendar Orchestration',
      description: 'Syncs calendars, manages availability, and automates booking workflows.',
      capabilities: [
        'Real-time calendar read across multiple accounts',
        'Automatic timezone detection and conversion',
        'Reminder sequencing (24h, 1h, 15m)',
        'Rescheduling without manual intervention',
      ],
      triggers: [
        'Lead requests meeting in chat or email',
        'Proposal accepted — auto-schedule kickoff',
        'Project milestone reached — schedule review call',
      ],
    },
    proposals: {
      name: 'Proposal Generation Engine',
      description: 'Builds customised proposals from templates with dynamic pricing and tracking.',
      capabilities: [
        'Template selection based on project type',
        'Dynamic pricing models (fixed, hourly, retainer)',
        'Open/click tracking and engagement scoring',
        'Automated follow-up cadence for unsigned proposals',
      ],
      triggers: [
        'Lead qualification score exceeds threshold',
        'Discovery call completed — auto-generate follow-up proposal',
        'Client requests quote via email or form',
      ],
    },
    invoicing: {
      name: 'Revenue Flow Manager',
      description: 'End-to-end invoice lifecycle from creation to collection.',
      capabilities: [
        'Auto-create invoices from time entries or milestones',
        'Payment gateway integration (Stripe, PayPal, etc)',
        'Overdue escalation with tiered reminder sequences',
        'Revenue forecasting and cash flow tracking',
      ],
      triggers: [
        'Project milestone marked complete',
        'Month-end for retainer clients',
        'Invoice becomes 7/14/30 days overdue',
      ],
    },
    client_comms: {
      name: 'Unified Client Inbox',
      description: 'Consolidated communication hub maintaining context across all channels.',
      capabilities: [
        'Multi-channel message aggregation (email, Slack, WhatsApp)',
        'Thread summarisation and action item extraction',
        'SLA monitoring and deadline alerting',
        'Smart routing to human stakeholders when needed',
      ],
      triggers: [
        'Any new client message across connected channels',
        'SLA threshold approaching (e.g. 4h response window)',
        'Negative sentiment detected in client message',
      ],
    },
    content: {
      name: 'Content Pipeline Engine',
      description: 'Manages ideation, creation, scheduling, and distribution of content assets.',
      capabilities: [
        'Topic ideation from industry trends and keyword gaps',
        'Draft generation with brand voice consistency',
        'Multi-platform formatting (LinkedIn carousels, threads, newsletters)',
        'Performance tracking and content iteration suggestions',
      ],
      triggers: [
        'Scheduled publishing slot available',
        'Trending topic detected in industry',
        'Weekly newsletter draft due',
      ],
    },
    reviews: {
      name: 'Social Proof Collector',
      description: 'Automates review requests, monitors platforms, and repurposes feedback.',
      capabilities: [
        'Automated review request triggering at project milestones',
        'Multi-platform review monitoring (Google, Trustpilot, G2, etc)',
        'Sentiment analysis on incoming reviews',
        'Testimonial formatting for website and proposals',
      ],
      triggers: [
        'Project marked complete in project management tool',
        '7/30 days post-delivery milestone',
        'New review detected on monitored platform',
      ],
    },
    reporting: {
      name: 'Business Intelligence Engine',
      description: 'Compiles data from all connected tools into actionable dashboards and reports.',
      capabilities: [
        'Multi-tool data aggregation (CRM, accounting, time-tracker)',
        'KPI calculation with YoY and MoM comparisons',
        'Anomaly detection for concerning metric shifts',
        'Automated report generation in multiple formats',
      ],
      triggers: [
        'Scheduled report time (daily/weekly/monthly)',
        'Anomaly detected in tracked metric',
        'End of month/quarter/period',
      ],
    },
  };

  const base = skills[purpose];
  return {
    ...base,
    purpose,
  };
}

function buildTools(purpose: Purpose, _answers: Record<string, string | string[]>): ToolSpec[] {
  const map: Record<string, Record<string, ToolSpec[]>> = {
    leads: {
      source: [
        { name: 'Website Form Capture', category: 'Ingestion', description: 'Captures form submissions and routes to CRM', setupNotes: 'Connect via webhooks or Zapier', purpose: 'leads' },
        { name: 'LinkedIn Sales Navigator', category: 'Enrichment', description: 'Enriches lead profiles with company and role data', setupNotes: 'Requires Sales Navigator subscription', purpose: 'leads' },
      ],
    },
    scheduling: {
      tool: [
        { name: 'Calendly / Cal.com', category: 'Booking', description: 'Public booking pages with real-time availability', setupNotes: 'Sync primary calendar and set buffer rules', purpose: 'scheduling' },
        { name: 'Google Calendar API', category: 'Calendar', description: 'Read/write calendar events and availability', setupNotes: 'OAuth connection required', purpose: 'scheduling' },
      ],
    },
    proposals: {
      format: [
        { name: 'DocuSign / PandaDoc', category: 'E-signature', description: 'Send proposals and collect electronic signatures', setupNotes: 'Upload brand templates', purpose: 'proposals' },
        { name: 'Google Docs API', category: 'Document', description: 'Generate and share dynamic proposals', setupNotes: 'Service account with Drive scope', purpose: 'proposals' },
      ],
    },
    invoicing: {
      tool: [
        { name: 'Stripe API', category: 'Payments', description: 'Create invoices, track payments, and manage subscriptions', setupNotes: 'Restricted API key with read permissions', purpose: 'invoicing' },
        { name: 'QuickBooks / Xero API', category: 'Accounting', description: 'Sync invoices and reconcile transactions', setupNotes: 'OAuth + company file connection', purpose: 'invoicing' },
      ],
    },
    client_comms: {
      channels: [
        { name: 'Slack API', category: 'Messaging', description: 'Read/write messages in client channels', setupNotes: 'Bot token with appropriate channel scopes', purpose: 'client_comms' },
        { name: 'Gmail / Outlook API', category: 'Email', description: 'Send and receive client emails with thread context', setupNotes: 'OAuth + delegated access', purpose: 'client_comms' },
      ],
    },
    content: {
      distribution: [
        { name: 'Buffer / Hypefury', category: 'Scheduling', description: 'Queue and publish content across social platforms', setupNotes: 'Connect all social accounts', purpose: 'content' },
        { name: 'Notion API', category: 'CMS', description: 'Draft, store, and organise content calendar', setupNotes: 'Integration token for content database', purpose: 'content' },
      ],
    },
    reviews: {
      platforms: [
        { name: 'Google My Business API', category: 'Reviews', description: 'Monitor and respond to Google Reviews', setupNotes: 'Business account + API key', purpose: 'reviews' },
        { name: 'Trustpilot API', category: 'Reviews', description: 'Pull review data and send review invites', setupNotes: 'Business API credentials', purpose: 'reviews' },
      ],
    },
    reporting: {
      format: [
        { name: 'Notion / Google Sheets API', category: 'Dashboard', description: 'Build live dashboards with metric feeds', setupNotes: 'Database ID or spreadsheet ID', purpose: 'reporting' },
        { name: 'Zapier / Make', category: 'Automation', description: 'Connect multiple data sources for aggregation', setupNotes: 'Pro plan recommended for multi-step Zaps', purpose: 'reporting' },
      ],
    },
  };

  const pMap = map[purpose] || {};
  return Object.values(pMap).flat();
}

function getStackTools(_selected: string[]): ToolSpec[] {
  const stack: Record<string, ToolSpec> = {
    'OpenAI': { name: 'OpenAI API', category: 'LLM', description: 'GPT-4/4o for reasoning, drafting, and analysis', setupNotes: 'API key with rate-limit monitoring', purpose: 'leads' },
    'Anthropic': { name: 'Anthropic Claude API', category: 'LLM', description: 'Claude for long-context tasks and nuanced reasoning', setupNotes: 'API key + usage monitoring', purpose: 'leads' },
    'Zapier': { name: 'Zapier', category: 'Automation', description: 'No-code connector between 6000+ apps', setupNotes: 'Pro plan for multi-step Zaps', purpose: 'leads' },
    'Make': { name: 'Make (Integromat)', category: 'Automation', description: 'Visual automation builder with advanced branching', setupNotes: 'Team plan for collaboration', purpose: 'leads' },
    'Zoho': { name: 'Zoho CRM', category: 'CRM', description: 'CRM with agent-friendly API and workflow automation', setupNotes: 'API token + module permissions', purpose: 'leads' },
    'HubSpot': { name: 'HubSpot CRM', category: 'CRM', description: 'Free CRM with extensive API and enrichment features', setupNotes: 'Private app with scopes', purpose: 'leads' },
    'Salesforce': { name: 'Salesforce API', category: 'CRM', description: 'Enterprise CRM with custom object support', setupNotes: 'Connected app + OAuth flow', purpose: 'leads' },
    'Stripe': { name: 'Stripe API', category: 'Payments', description: 'Payments, invoicing, and subscription management', setupNotes: 'Restricted API key', purpose: 'leads' },
    'Google': { name: 'Google Workspace APIs', category: 'Productivity', description: 'Gmail, Calendar, Drive, Sheets integration', setupNotes: 'OAuth consent screen + service account', purpose: 'leads' },
  };

  return _selected.map(s => stack[s]).filter(Boolean);
}

function buildPermissions(toneTools: ToneToolsPermissions, _purposes: Purpose[]): PermissionSpec[] {
  const perms: PermissionSpec[] = [
    { name: 'Read Client Data', description: 'Access to client profiles, project history, and communication history', accessLevel: 'read' },
    { name: 'Write Messages', description: 'Send emails, DMs, and chat messages on behalf of the business', accessLevel: 'write' },
    { name: 'Manage Calendar', description: 'Create, modify, and cancel calendar events', accessLevel: 'write' },
    { name: 'Create Invoices', description: 'Generate and send invoices via connected payment platforms', accessLevel: 'write' },
    { name: 'Publish Content', description: 'Post to social media, publish blog posts, and send newsletters', accessLevel: 'write' },
  ];

  return perms.map(p => ({
    ...p,
    enabled: toneTools.permissions[p.name] ?? false,
  })) as any;
}

function buildSetupSteps(_purposes: Purpose[], tools: ToolSpec[]): SetupStep[] {
  const steps: SetupStep[] = [
    {
      step: 1,
      title: 'Environment & Credentials',
      instructions: [
        'Create API accounts for selected tools: OpenAI/Anthropic, Zapier/Make, and any CRM/payment platforms',
        'Generate restricted API keys where possible — never share admin keys with agents',
        'Store all credentials in a secure vault (e.g. 1Password, Bitwarden, or Doppler)',
      ],
      estimatedTime: '30 min',
    },
    {
      step: 2,
      title: 'Agent Instances',
      instructions: [
        `Create ${_purposes.length} dedicated agent instances in your chosen platform (e.g. Stellio Forge, Custom GPTs, or n8n agents)`,
        'Name each agent according to the persona assigned above',
        'Attach the relevant skill definitions and tool permissions to each instance',
      ],
      estimatedTime: '20 min',
    },
    {
      step: 3,
      title: 'Tool Integrations',
      instructions: [
        ...tools.slice(0, 4).map(t => `Connect ${t.name}: ${t.setupNotes}`),
        'Test each integration with a sandbox record before live deployment',
      ],
      estimatedTime: '45 min',
    },
    {
      step: 4,
      title: 'Workflow Wiring',
      instructions: [
        'Map trigger events from Questionnaire answers to agent action sequences',
        'Set up escalation rules — when does the agent stop and hand over to a human?',
        'Configure notification channels and stakeholder routing',
      ],
      estimatedTime: '30 min',
    },
    {
      step: 5,
      title: 'Testing & Launch',
      instructions: [
        'Run each agent through a realistic test scenario',
        'Review outputs for tone consistency and accuracy',
        'Enable live mode and monitor for the first 7 days with human oversight',
      ],
      estimatedTime: '60 min',
    },
  ];

  return steps;
}

export function formatPlanAsMarkdown(plan: AgentPlan): string {
  return `# Agent Setup Plan

${plan.summary}

---

## Personas (${plan.personas.length})

${plan.personas.map(p => `### ${PURPOSE_EMOJI[p.purpose]} ${p.name}
**Role:** ${p.role}
**Tone:** ${p.tone}
**Description:** ${p.description}

**Responsibilities:**
${p.responsibilities.map(r => `- ${r}`).join('\n')}

**Example Interactions:**
${p.exampleInteractions.map(e => `- "${e}"`).join('\n')}
`).join('\n---\n')}

---

## Skills (${plan.skills.length})

${plan.skills.map(s => `### ${s.name}
**For:** ${s.purpose}
${s.description}

**Capabilities:**
${s.capabilities.map(c => `- ${c}`).join('\n')}

**Triggers:**
${s.triggers.map(t => `- ${t}`).join('\n')}
`).join('\n---\n')}

---

## Tools (${plan.tools.length})

${plan.tools.map(t => `| ${t.name} | ${t.category} | ${t.description} |`).join('\n')}

---

## Permissions

${plan.permissions.map(p => `- **${p.name}** — ${p.description} (${p.accessLevel.toUpperCase()})`).join('\n')}

---

## Setup Steps

${plan.setupSteps.map(s => `### Step ${s.step}: ${s.title}
**Est. time:** ${s.estimatedTime}
${s.instructions.map(i => `1. ${i}`).join('\n')}
`).join('\n')}
`;
}
