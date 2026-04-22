// Purpose card definitions with icons compatible with lucide-react
export type Purpose = 
  | 'leads' 
  | 'scheduling' 
  | 'proposals' 
  | 'invoicing' 
  | 'client_comms' 
  | 'content' 
  | 'reviews' 
  | 'reporting';

export interface PurposeCard {
  id: Purpose;
  label: string;
  description: string;
  icon: string;
}

export const PURPOSES: PurposeCard[] = [
  {
    id: 'leads',
    label: 'Lead Generation',
    description: 'Qualify, score, and route inbound leads automatically',
    icon: 'Users',
  },
  {
    id: 'scheduling',
    label: 'Scheduling',
    description: 'Book meetings, send reminders, and manage calendars',
    icon: 'CalendarClock',
  },
  {
    id: 'proposals',
    label: 'Proposals',
    description: 'Draft, send, and track project proposals and quotes',
    icon: 'FileText',
  },
  {
    id: 'invoicing',
    label: 'Invoicing',
    description: 'Create invoices, track payments, and chase overdue bills',
    icon: 'Receipt',
  },
  {
    id: 'client_comms',
    label: 'Client Comms',
    description: 'Manage emails, DMs, and keep clients in the loop',
    icon: 'MessageSquare',
  },
  {
    id: 'content',
    label: 'Content',
    description: 'Create, schedule, and distribute content across channels',
    icon: 'PenTool',
  },
  {
    id: 'reviews',
    label: 'Reviews',
    description: 'Collect testimonials, handle feedback, and build social proof',
    icon: 'Star',
  },
  {
    id: 'reporting',
    label: 'Reporting',
    description: 'Generate dashboards, KPI summaries, and performance updates',
    icon: 'BarChart3',
  },
];

export interface Question {
  id: string;
  label: string;
  type: 'text' | 'textarea' | 'select' | 'multiselect' | 'number';
  options?: string[];
  placeholder?: string;
  required?: boolean;
}

export interface TopicSection {
  purpose: Purpose;
  title: string;
  description: string;
  questions: Question[];
}

export const TOPIC_QUESTIONS: Record<Purpose, TopicSection> = {
  leads: {
    purpose: 'leads',
    title: 'Lead Generation',
    description: 'Define how agents will find, score, and route potential clients.',
    questions: [
      { id: 'lead_source', label: 'Where do your leads come from?', type: 'multiselect', options: ['Website forms', 'Social media', 'Referrals', 'Cold outreach', 'Ads (Google/Facebook)', 'Events / networking', 'Other'], required: true },
      { id: 'lead_qualification', label: 'What qualifies a lead for you?', type: 'textarea', placeholder: 'Budget threshold, timeline, project size, industry...', required: true },
      { id: 'lead_routing', label: 'Who should hot leads be routed to?', type: 'text', placeholder: 'Your email, a team member, or a CRM stage?', required: true },
      { id: 'lead_volume', label: 'How many leads do you get per month?', type: 'number', placeholder: 'Approximate number', required: false },
    ],
  },
  scheduling: {
    purpose: 'scheduling',
    title: 'Scheduling',
    description: 'Set up how agents will manage your calendar and appointments.',
    questions: [
      { id: 'scheduling_tool', label: 'What scheduling tools do you use?', type: 'multiselect', options: ['Calendly', 'Google Calendar', 'Cal.com', 'Microsoft Outlook', 'Acuity', 'None yet'], required: true },
      { id: 'meeting_types', label: 'What types of meetings do you book?', type: 'multiselect', options: ['Discovery calls', 'Project kickoffs', 'Check-ins', 'Demo calls', 'Strategy sessions', 'Support calls'], required: true },
      { id: 'scheduling_rules', label: 'Any scheduling restrictions?', type: 'textarea', placeholder: 'e.g. No meetings before 9am, 24h notice required, buffer between calls...', required: false },
      { id: 'no_show_handling', label: 'How should no-shows be handled?', type: 'select', options: ['Send follow-up email to reschedule', 'Mark lead as cold', 'Send reminder SMS 1h before', 'Flag in CRM for manual review'], required: true },
    ],
  },
  proposals: {
    purpose: 'proposals',
    title: 'Proposals',
    description: 'Configure how agents draft, personalise, and track proposals.',
    questions: [
      { id: 'proposal_format', label: 'What format do your proposals take?', type: 'multiselect', options: ['PDF document', 'Web page / microsite', 'Google Doc', 'Notion page', 'Email summary', 'In-platform quote'], required: true },
      { id: 'proposal_pricing', label: 'How is pricing structured?', type: 'select', options: ['Fixed price packages', 'Hourly rates', 'Value-based pricing', 'Monthly retainers', 'Custom per project'], required: true },
      { id: 'proposal_elements', label: 'What must every proposal include?', type: 'textarea', placeholder: 'Case studies, timeline, scope, terms, testimonials...', required: true },
      { id: 'proposal_expiry', label: 'How long are proposals valid for?', type: 'select', options: ['7 days', '14 days', '30 days', 'Until revoked', 'Custom'], required: true },
    ],
  },
  invoicing: {
    purpose: 'invoicing',
    title: 'Invoicing',
    description: 'Automate invoice creation, delivery, and payment follow-ups.',
    questions: [
      { id: 'invoicing_tool', label: 'What invoicing software do you use?', type: 'select', options: ['Stripe', 'QuickBooks', 'FreshBooks', 'Wave', 'Xero', 'Zoho Invoice', 'Bonsai', 'None yet'], required: true },
      { id: 'payment_terms', label: 'What are your standard payment terms?', type: 'select', options: ['Net 7', 'Net 14', 'Net 30', 'Due on receipt', '50% upfront, 50% on delivery'], required: true },
      { id: 'invoice_frequency', label: 'How often do you invoice clients?', type: 'multiselect', options: ['Per project', 'Monthly retainer', 'Bi-weekly', 'Milestone-based', 'Hourly / time-tracking'], required: true },
      { id: 'overdue_action', label: 'What should happen on overdue invoices?', type: 'textarea', placeholder: 'e.g. Send reminder after 3 days, escalate to collections after 30 days...', required: true },
    ],
  },
  client_comms: {
    purpose: 'client_comms',
    title: 'Client Comms',
    description: 'Set expectations for client messaging, updates, and support.',
    questions: [
      { id: 'communication_channels', label: 'How do clients contact you?', type: 'multiselect', options: ['Email', 'Slack', 'WhatsApp', 'Phone calls', 'Video calls', 'Project management tool', 'Social DMs'], required: true },
      { id: 'response_time_sla', label: 'What is your target response time?', type: 'select', options: ['Same business day', 'Within 4 hours', 'Within 24 hours', 'Within 48 hours', 'It varies by channel'], required: true },
      { id: 'project_updates', label: 'How often should clients get project updates?', type: 'select', options: ['Daily', 'Weekly', 'Bi-weekly', 'At milestones only', 'On demand'], required: true },
      { id: 'escalation_trigger', label: 'When should a message be escalated to you?', type: 'textarea', placeholder: 'e.g. Client is upset, scope change requested, budget issue...', required: true },
    ],
  },
  content: {
    purpose: 'content',
    title: 'Content',
    description: 'Define the agent\'s role in content creation and distribution.',
    questions: [
      { id: 'content_types', label: 'What content do you create?', type: 'multiselect', options: ['Blog posts', 'Social media posts', 'Newsletters', 'Case studies', 'Video scripts', 'Podcast show notes', 'Ad copy'], required: true },
      { id: 'content_distribution', label: 'Where is content published?', type: 'multiselect', options: ['Company website / blog', 'LinkedIn', 'Instagram', 'X / Twitter', 'YouTube', 'Newsletter platform', 'TikTok'], required: true },
      { id: 'brand_voice', label: 'Describe your brand voice (briefly)', type: 'textarea', placeholder: 'e.g. Professional but warm, bold and opinionated, playful and educational...', required: true },
      { id: 'content_approval', label: 'Do you need to approve content before publishing?', type: 'select', options: ['Always', 'Only for major posts', 'Never — fully automated'], required: true },
    ],
  },
  reviews: {
    purpose: 'reviews',
    title: 'Reviews',
    description: 'Automate review requests, testimonial collection, and social proof.',
    questions: [
      { id: 'review_platforms', label: 'Which review platforms matter to you?', type: 'multiselect', options: ['Google Reviews', 'Trustpilot', 'G2', 'Capterra', 'Yelp', 'Clutch', 'Facebook'], required: true },
      { id: 'review_timing', label: 'When should we ask for a review?', type: 'select', options: ['Project completion', '30 days after delivery', 'Milestone achieved', 'Contract renewal', 'Quarterly check-ins'], required: true },
      { id: 'negative_review_action', label: 'How should negative reviews be handled?', type: 'text', placeholder: 'e.g. Escalate to me immediately, draft empathetic response for approval...', required: true },
      { id: 'testimonial_use', label: 'Where do testimonials get used?', type: 'multiselect', options: ['Website homepage', 'Proposals', 'Social media', 'Email sequences', 'Sales deck'], required: true },
    ],
  },
  reporting: {
    purpose: 'reporting',
    title: 'Reporting',
    description: 'Configure dashboards and reports the agent will generate.',
    questions: [
      { id: 'report_kpis', label: 'What KPIs matter most?', type: 'multiselect', options: ['Revenue', 'Lead volume & conversion', 'Client retention rate', 'Project profitability', 'Active project count', 'Cash flow', 'Client satisfaction'], required: true },
      { id: 'report_frequency', label: 'How often do you want reports?', type: 'select', options: ['Daily', 'Weekly', 'Monthly', 'Quarterly'], required: true },
      { id: 'report_format', label: 'Preferred report format?', type: 'multiselect', options: ['Email summary', 'Dashboard link', 'PDF report', 'Slack message', 'Spreadsheet'], required: true },
      { id: 'report_recipients', label: 'Who receives the reports?', type: 'text', placeholder: 'Your email, team members, stakeholders...', required: true },
    ],
  },
};
