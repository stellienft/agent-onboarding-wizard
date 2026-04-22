import { motion } from 'framer-motion';
import { useState } from 'react';
import type { ToneToolsPermissions } from '../lib/agentPlan';
import type { Purpose } from '../lib/questions';

interface Step4FinalProps {
  permissions: Record<string, boolean>;
  onPermissionChange: (key: string, value: boolean) => void;
  toneTools: ToneToolsPermissions;
  onToneToolsChange: (update: Partial<ToneToolsPermissions>) => void;
  purposes: Purpose[];
  onSubmit: () => void;
  isSubmitting: boolean;
}

const TONE_OPTIONS = [
  { id: 'formal', label: 'Formal', desc: 'Conservative, polite, structured' },
  { id: 'friendly', label: 'Friendly', desc: 'Warm, approachable, personable' },
  { id: 'casual', label: 'Casual', desc: 'Relaxed, conversational, emoji-friendly' },
  { id: 'persuasive', label: 'Persuasive', desc: 'Confident, benefit-driven, urgent' },
  { id: 'consultative', label: 'Consultative', desc: 'Inquisitive, educational, advisory' },
];

const TOOL_OPTIONS = ['OpenAI', 'Anthropic', 'Zapier', 'Make', 'Zoho', 'HubSpot', 'Salesforce', 'Stripe', 'Google'];

const NOTIF_CHANNELS = ['Email', 'Slack', 'SMS', 'Push notifications'];

const permissionKeys: Record<string, { label: string; depends?: Purpose[] }> = {
  'Read Client Data': { label: 'Read Client Data' },
  'Write Messages': { label: 'Send Messages & Emails', depends: ['client_comms'] },
  'Manage Calendar': { label: 'Manage Calendar', depends: ['scheduling'] },
  'Create Invoices': { label: 'Create Invoices', depends: ['invoicing'] },
  'Publish Content': { label: 'Publish Content', depends: ['content'] },
};

export default function Step4Final({ permissions, onPermissionChange, toneTools, onToneToolsChange, purposes, onSubmit, isSubmitting }: Step4FinalProps) {
  const [accepted, setAccepted] = useState(false);

  const relevantPerms = Object.entries(permissionKeys).filter(([_, v]) => {
    if (!v.depends) return true;
    return v.depends.some(d => purposes.includes(d));
  });

  const canSubmit = toneTools.tone.length > 0 
    && toneTools.toolsSelected.length > 0 
    && toneTools.notificationFrequency.length > 0 
    && toneTools.notificationChannels.length > 0
    && accepted;

  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      className="w-full max-w-2xl mx-auto"
    >
      <h2 className="text-3xl font-bold text-text mb-2 text-center">Tone, tools & permissions</h2>
      <p className="text-text-muted text-center mb-8">Final configuration before your AI team is assembled.</p>

      {/* Tone */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-text mb-3">Agent tone</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {TONE_OPTIONS.map(t => (
            <button
              key={t.id}
              onClick={() => onToneToolsChange({ tone: t.id })}
              className={`p-4 rounded-xl border text-left transition-all cursor-pointer
                ${toneTools.tone === t.id 
                  ? 'border-primary bg-primary/10 text-primary' 
                  : 'border-surface-card bg-surface-light text-text hover:border-card-hover'
                }`}
            >
              <div className="font-semibold mb-1">{t.label}</div>
              <div className="text-xs text-text-muted">{t.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Permissions */}
      {relevantPerms.length > 0 && (
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-text mb-3">Permissions</h3>
          <p className="text-sm text-text-muted mb-3">Only relevant permissions are shown based on your selected agents.</p>
          <div className="space-y-3">
            {relevantPerms.map(([key, { label }]) => (
              <label key={key} className="flex items-center gap-3 p-3 rounded-xl bg-surface-light border border-surface-card cursor-pointer hover:border-card-hover transition-all">
                <input
                  type="checkbox"
                  checked={permissions[key] || false}
                  onChange={(e) => onPermissionChange(key, e.target.checked)}
                  className="w-5 h-5 rounded border-surface-card bg-surface-light text-primary focus:ring-primary/50"
                />
                <span className="text-text font-medium">{label}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Tool Stack */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-text mb-3">Tool stack</h3>
        <div className="flex flex-wrap gap-2">
          {TOOL_OPTIONS.map(tool => {
            const selected = toneTools.toolsSelected.includes(tool);
            return (
              <button
                key={tool}
                onClick={() => {
                  const next = selected 
                    ? toneTools.toolsSelected.filter(t => t !== tool)
                    : [...toneTools.toolsSelected, tool];
                  onToneToolsChange({ toolsSelected: next });
                }}
                className={`px-4 py-2 rounded-full text-sm font-medium border transition-all cursor-pointer
                  ${selected 
                    ? 'border-primary bg-primary/10 text-primary' 
                    : 'border-surface-card bg-surface-light text-text-muted hover:border-card-hover'
                  }`}
              >
                {tool}
              </button>
            );
          })}
        </div>
      </div>

      {/* Notification Preferences */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-text mb-3">Notification settings</h3>
        
        <div className="mb-4">
          <label className="block text-sm text-text-muted mb-2">How often?</label>
          <div className="flex flex-wrap gap-2">
            {['Real-time', 'Daily digest', 'Weekly summary', 'Monthly report'].map(freq => (
              <button
                key={freq}
                onClick={() => onToneToolsChange({ notificationFrequency: freq })}
                className={`px-4 py-2 rounded-full text-sm font-medium border transition-all cursor-pointer
                  ${toneTools.notificationFrequency === freq 
                    ? 'border-primary bg-primary/10 text-primary' 
                    : 'border-surface-card bg-surface-light text-text-muted hover:border-card-hover'
                  }`}
              >
                {freq}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm text-text-muted mb-2">Where?</label>
          <div className="flex flex-wrap gap-2">
            {NOTIF_CHANNELS.map(ch => {
              const selected = toneTools.notificationChannels.includes(ch);
              return (
                <button
                  key={ch}
                  onClick={() => {
                    const next = selected 
                      ? toneTools.notificationChannels.filter(c => c !== ch)
                      : [...toneTools.notificationChannels, ch];
                    onToneToolsChange({ notificationChannels: next });
                  }}
                  className={`px-4 py-2 rounded-full text-sm font-medium border transition-all cursor-pointer
                    ${selected 
                      ? 'border-primary bg-primary/10 text-primary' 
                      : 'border-surface-card bg-surface-light text-text-muted hover:border-card-hover'
                    }`}
                >
                  {ch}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Agreement */}
      <div className="mb-8 p-4 rounded-xl border border-surface-card bg-surface-light">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={accepted}
            onChange={(e) => setAccepted(e.target.checked)}
            className="mt-1 w-5 h-5 rounded border-surface-card bg-surface text-primary focus:ring-primary/50"
          />
          <span className="text-sm text-text-muted leading-relaxed">
            I authorise these AI agents to act on behalf of my business within the permissions and tools selected above. I understand that certain actions (sending invoices, publishing content, sending messages) will execute automatically and can review logs at any time.
          </span>
        </label>
      </div>

      <div className="flex justify-center">
        <button
          onClick={onSubmit}
          disabled={!canSubmit || isSubmitting}
          className={`px-10 py-3.5 rounded-xl font-bold text-lg transition-all duration-200 cursor-pointer
            ${canSubmit 
              ? 'bg-primary hover:bg-primary-dark text-white shadow-xl shadow-primary/30' 
              : 'bg-surface-card text-text-muted cursor-not-allowed'
            }`}
        >
          {isSubmitting ? 'Assembling your AI team...' : 'Confirm & Build My Agents'}
        </button>
      </div>
    </motion.div>
  );
}
