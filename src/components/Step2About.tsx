import { motion } from 'framer-motion';
import type { AboutYou } from '../lib/agentPlan';

interface Step2AboutProps {
  data: AboutYou;
  onChange: (field: keyof AboutYou, value: string) => void;
  onContinue: () => void;
}

const REQUIRED: (keyof AboutYou)[] = ['businessName', 'industry', 'teamSize', 'email'];
const TEAM_OPTIONS = ['1', '2-5', '6-15', '15+'];
const TIMEZONE_OPTIONS = [
  'UTC', 
  'America/New_York', 
  'America/Chicago', 
  'America/Denver',
  'America/Los_Angeles', 
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Asia/Dubai',
  'Asia/Singapore',
  'Asia/Tokyo',
  'Australia/Sydney',
];

export default function Step2About({ data, onChange, onContinue }: Step2AboutProps) {
  const isComplete = REQUIRED.every(f => (data[f] || '').trim().length > 0);

  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      className="w-full max-w-xl mx-auto"
    >
      <h2 className="text-3xl font-bold text-text mb-2 text-center">About you</h2>
      <p className="text-text-muted text-center mb-8">Tell us about your business so the agents know who they represent.</p>

      <div className="space-y-5 mb-8">
        <div>
          <label className="block text-sm font-medium text-text-muted mb-1.5">Business name *</label>
          <input
            type="text"
            value={data.businessName}
            onChange={(e) => onChange('businessName', e.target.value)}
            placeholder="Acme Design Studio"
            className="w-full px-4 py-3 rounded-xl bg-surface-light border border-surface-card text-text placeholder:text-text-muted/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-text-muted mb-1.5">Industry *</label>
          <input
            type="text"
            value={data.industry}
            onChange={(e) => onChange('industry', e.target.value)}
            placeholder="Web design, SaaS, consulting..."
            className="w-full px-4 py-3 rounded-xl bg-surface-light border border-surface-card text-text placeholder:text-text-muted/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-text-muted mb-1.5">Team size *</label>
          <div className="grid grid-cols-4 gap-2">
            {TEAM_OPTIONS.map(opt => (
              <button
                key={opt}
                onClick={() => onChange('teamSize', opt)}
                className={`py-2.5 rounded-xl text-sm font-medium border transition-all cursor-pointer
                  ${data.teamSize === opt 
                    ? 'border-primary bg-primary/10 text-primary' 
                    : 'border-surface-card bg-surface-light text-text-muted hover:border-card-hover'
                  }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-text-muted mb-1.5">Email *</label>
          <input
            type="email"
            value={data.email}
            onChange={(e) => onChange('email', e.target.value)}
            placeholder="you@business.com"
            className="w-full px-4 py-3 rounded-xl bg-surface-light border border-surface-card text-text placeholder:text-text-muted/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-text-muted mb-1.5">Website</label>
          <input
            type="url"
            value={data.website}
            onChange={(e) => onChange('website', e.target.value)}
            placeholder="https://..."
            className="w-full px-4 py-3 rounded-xl bg-surface-light border border-surface-card text-text placeholder:text-text-muted/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-text-muted mb-1.5">Phone</label>
          <input
            type="tel"
            value={data.phone}
            onChange={(e) => onChange('phone', e.target.value)}
            placeholder="+1 555 000 0000"
            className="w-full px-4 py-3 rounded-xl bg-surface-light border border-surface-card text-text placeholder:text-text-muted/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-text-muted mb-1.5">Timezone</label>
          <select
            value={data.timezone}
            onChange={(e) => onChange('timezone', e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-surface-light border border-surface-card text-text focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all appearance-none cursor-pointer"
          >
            {TIMEZONE_OPTIONS.map(tz => (
              <option key={tz} value={tz} className="bg-surface-light text-text">{tz}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex justify-center">
        <button
          onClick={onContinue}
          disabled={!isComplete}
          className={`px-8 py-3 rounded-xl font-semibold text-lg transition-all duration-200 cursor-pointer
            ${isComplete 
              ? 'bg-primary hover:bg-primary-dark text-white shadow-lg shadow-primary/30' 
              : 'bg-surface-card text-text-muted cursor-not-allowed'
            }`}
        >
          Continue
        </button>
      </div>
    </motion.div>
  );
}
