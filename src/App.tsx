import { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, Sparkles, Download, ChevronRight } from 'lucide-react';
import ProgressBar from './components/ProgressBar';
import Step1Purpose from './components/Step1Purpose';
import Step2About from './components/Step2About';
import Step3Topics from './components/Step3Topics';
import Step4Final from './components/Step4Final';
import type { Purpose } from './lib/questions';
import type { AboutYou, ToneToolsPermissions, AgentPlan } from './lib/agentPlan';
import { generateAgentPlan, formatPlanAsMarkdown } from './lib/agentPlan';

export default function App() {
  const [step, setStep] = useState(1);
  const [totalSteps, setTotalSteps] = useState(4);
  const [purposes, setPurposes] = useState<Purpose[]>([]);
  const [aboutYou, setAboutYou] = useState<AboutYou>({
    businessName: '',
    industry: '',
    teamSize: '',
    website: '',
    email: '',
    phone: '',
    timezone: 'UTC',
  });
  const [topicAnswers, setTopicAnswers] = useState<Record<string, Record<string, string | string[]>>>({});
  const [topicSectionIndex, setTopicSectionIndex] = useState(0);
  const [permissions, setPermissions] = useState<Record<string, boolean>>({});
  const [toneTools, setToneTools] = useState<ToneToolsPermissions>({
    tone: '',
    toolsSelected: [],
    notificationFrequency: '',
    notificationChannels: [],
    permissions: {},
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [plan, setPlan] = useState<AgentPlan | null>(null);
  const [error, setError] = useState('');

  // Update total steps when purposes change
  useMemo(() => {
    const topicCount = purposes.length;
    setTotalSteps(3 + topicCount); // Purpose + About + N topics + Final
  }, [purposes]);

  const getProgressStep = useCallback(() => {
    if (step === 1) return 1;
    if (step === 2) return 2;
    if (step === 3) return 2 + topicSectionIndex + 1;
    if (step === 4) return totalSteps;
    return 1;
  }, [step, topicSectionIndex, totalSteps]);

  const handlePurposeToggle = useCallback((id: Purpose) => {
    setPurposes(prev => 
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    );
  }, []);

  const handleAboutChange = useCallback((field: keyof AboutYou, value: string) => {
    setAboutYou(prev => ({ ...prev, [field]: value }));
  }, []);

  const handleTopicAnswer = useCallback((purpose: string, qId: string, value: string | string[]) => {
    setTopicAnswers(prev => ({
      ...prev,
      [purpose]: {
        ...prev[purpose],
        [qId]: value,
      },
    }));
  }, []);

  const handlePermissionChange = useCallback((key: string, value: boolean) => {
    setPermissions(prev => ({
      ...prev,
      [key]: value,
    }));
  }, []);

  const handleToneToolsChange = useCallback((update: Partial<ToneToolsPermissions>) => {
    setToneTools(prev => ({
      ...prev,
      ...update,
    }));
  }, []);

  const handleSubmit = useCallback(async () => {
    setIsSubmitting(true);
    setError('');

    try {
      const generatedPlan = generateAgentPlan(purposes, aboutYou, topicAnswers, {
        ...toneTools,
        permissions,
      });
      setPlan(generatedPlan);

      const markdown = formatPlanAsMarkdown(generatedPlan);

      // Send to server
      const response = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          aboutYou,
          purposes,
          topicAnswers,
          toneTools: { ...toneTools, permissions },
          plan: generatedPlan,
          planMarkdown: markdown,
        }),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to send plan');
      }

      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setIsSubmitting(false);
    }
  }, [purposes, aboutYou, topicAnswers, toneTools, permissions]);

  const downloadPlan = useCallback(() => {
    if (!plan) return;
    const blob = new Blob([formatPlanAsMarkdown(plan)], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${aboutYou.businessName || 'Agent'}_Setup_Plan.md`;
    a.click();
    URL.revokeObjectURL(url);
  }, [plan, aboutYou.businessName]);

  return (
    <div className="min-h-screen bg-surface flex flex-col items-center px-4 py-8">
      <div className="w-full max-w-4xl mb-6 text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Sparkles className="text-primary" size={28} />
          <h1 className="text-2xl font-bold text-text">Agent Onboarding</h1>
        </div>
        <p className="text-text-muted text-sm">Configure your AI agent team in minutes</p>
      </div>

      {!submitted && (
        <ProgressBar current={getProgressStep()} total={totalSteps} />
      )}

      <div className="w-full max-w-4xl flex-1">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <Step1Purpose
              key="step1"
              selected={purposes}
              onToggle={handlePurposeToggle}
              onContinue={() => setStep(2)}
            />
          )}

          {step === 2 && (
            <Step2About
              key="step2"
              data={aboutYou}
              onChange={handleAboutChange}
              onContinue={() => {
                setTopicSectionIndex(0);
                setStep(3);
              }}
            />
          )}

          {step === 3 && purposes.length > 0 && (
            <Step3Topics
              key={`topic-${purposes[topicSectionIndex]}`}
              purposes={purposes}
              answers={topicAnswers}
              onAnswerChange={handleTopicAnswer}
              currentSection={topicSectionIndex}
              onContinue={() => {
                if (topicSectionIndex < purposes.length - 1) {
                  setTopicSectionIndex(prev => prev + 1);
                } else {
                  setStep(4);
                }
              }}
            />
          )}

          {step === 4 && !submitted && (
            <Step4Final
              key="step4"
              permissions={permissions}
              onPermissionChange={handlePermissionChange}
              toneTools={toneTools}
              onToneToolsChange={handleToneToolsChange}
              purposes={purposes}
              onSubmit={handleSubmit}
              isSubmitting={isSubmitting}
            />
          )}

          {submitted && (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-full max-w-2xl mx-auto text-center"
            >
              <div className="w-20 h-20 rounded-full bg-success/20 flex items-center justify-center mx-auto mb-6">
                <CheckCircle size={40} className="text-success" />
              </div>
              <h2 className="text-3xl font-bold text-text mb-3">Your AI team is ready</h2>
              <p className="text-text-muted mb-8">
                A detailed setup plan has been sent to <strong className="text-text">{aboutYou.email}</strong>.<br />
                You will receive full instructions, personas, and tool configurations shortly.
              </p>

              {plan && (
                <div className="space-y-4 max-h-[400px] overflow-y-auto text-left bg-surface-light rounded-2xl p-6 border border-surface-card mb-8">
                  <h3 className="font-bold text-text mb-3">Plan preview</h3>
                  
                  {plan.personas.map((p) => (
                    <div key={p.name} className="flex items-start gap-3 p-3 rounded-xl bg-surface border border-surface-card">
                      <ChevronRight size={18} className="text-primary mt-0.5 shrink-0" />
                      <div>
                        <div className="font-semibold text-text">{p.name}</div>
                        <div className="text-sm text-text-muted">{p.role}</div>
                      </div>
                    </div>
                  ))}

                  <div className="mt-4 grid grid-cols-3 gap-2">
                    <div className="text-center p-3 rounded-xl bg-surface border border-surface-card">
                      <div className="text-xl font-bold text-primary">{plan.personas.length}</div>
                      <div className="text-xs text-text-muted">Agents</div>
                    </div>
                    <div className="text-center p-3 rounded-xl bg-surface border border-surface-card">
                      <div className="text-xl font-bold text-primary">{plan.skills.length}</div>
                      <div className="text-xs text-text-muted">Skills</div>
                    </div>
                    <div className="text-center p-3 rounded-xl bg-surface border border-surface-card">
                      <div className="text-xl font-bold text-primary">{plan.tools.length}</div>
                      <div className="text-xs text-text-muted">Tools</div>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-center gap-3">
                <button
                  onClick={downloadPlan}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-surface-light border border-surface-card text-text hover:border-primary hover:text-primary transition-all cursor-pointer"
                >
                  <Download size={18} />
                  Download plan
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 p-4 rounded-xl bg-error/10 border border-error/30 text-error text-center max-w-xl mx-auto"
          >
            {error}
          </motion.div>
        )}
      </div>
    </div>
  );
}
