import { motion } from 'framer-motion';
import type { Purpose } from '../lib/questions';
import { TOPIC_QUESTIONS } from '../lib/questions';

interface Step3TopicsProps {
  purposes: Purpose[];
  answers: Record<string, Record<string, string | string[]>>;
  onAnswerChange: (purpose: string, qId: string, value: string | string[]) => void;
  onContinue: () => void;
  currentSection: number;
}

export default function Step3Topics({ purposes, answers, onAnswerChange, onContinue, currentSection }: Step3TopicsProps) {
  const purpose = purposes[currentSection];
  const section = TOPIC_QUESTIONS[purpose];
  const sectionAnswers = answers[purpose] || {};
  const allAnswered = section.questions.every(q => {
    if (!q.required) return true;
    const v = sectionAnswers[q.id];
    return Array.isArray(v) ? v.length > 0 : v?.trim().length > 0;
  });

  const nextLabel = currentSection < purposes.length - 1
    ? `Next: ${TOPIC_QUESTIONS[purposes[currentSection + 1]].title}`
    : 'Continue to final step';

  return (
    <motion.div
      key={purpose}
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.3 }}
      className="w-full max-w-2xl mx-auto"
    >
      <div className="text-center mb-8">
        <div className="text-sm text-primary font-semibold mb-1">
          Section {currentSection + 1} of {purposes.length}
        </div>
        <h2 className="text-3xl font-bold text-text mb-2">{section.title}</h2>
        <p className="text-text-muted">{section.description}</p>
      </div>

      <div className="space-y-6 mb-10">
        {section.questions.map((q) => {
          const v = sectionAnswers[q.id];
          return (
            <motion.div
              key={q.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
            >
              <label className="block text-sm font-medium text-text mb-2">
                {q.label} {q.required && <span className="text-error">*</span>}
              </label>

              {q.type === 'text' && (
                <input
                  type="text"
                  value={(v as string) || ''}
                  onChange={(e) => onAnswerChange(purpose, q.id, e.target.value)}
                  placeholder={q.placeholder}
                  className="w-full px-4 py-3 rounded-xl bg-surface-light border border-surface-card text-text placeholder:text-text-muted/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all"
                />
              )}

              {q.type === 'textarea' && (
                <textarea
                  rows={3}
                  value={(v as string) || ''}
                  onChange={(e) => onAnswerChange(purpose, q.id, e.target.value)}
                  placeholder={q.placeholder}
                  className="w-full px-4 py-3 rounded-xl bg-surface-light border border-surface-card text-text placeholder:text-text-muted/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all resize-none"
                />
              )}

              {q.type === 'number' && (
                <input
                  type="number"
                  value={(v as string) || ''}
                  onChange={(e) => onAnswerChange(purpose, q.id, e.target.value)}
                  placeholder={q.placeholder}
                  className="w-full px-4 py-3 rounded-xl bg-surface-light border border-surface-card text-text placeholder:text-text-muted/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all"
                />
              )}

              {q.type === 'select' && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {q.options?.map(opt => (
                    <button
                      key={opt}
                      onClick={() => onAnswerChange(purpose, q.id, opt)}
                      className={`py-2.5 px-3 rounded-xl text-sm font-medium border transition-all cursor-pointer text-center
                        ${v === opt 
                          ? 'border-primary bg-primary/10 text-primary' 
                          : 'border-surface-card bg-surface-light text-text-muted hover:border-card-hover'
                        }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}

              {q.type === 'multiselect' && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {q.options?.map(opt => {
                    const selected = Array.isArray(v) ? v.includes(opt) : false;
                    return (
                      <button
                        key={opt}
                        onClick={() => {
                          const current = Array.isArray(v) ? [...v] : [];
                          const next = selected
                            ? current.filter(x => x !== opt)
                            : [...current, opt];
                          onAnswerChange(purpose, q.id, next);
                        }}
                        className={`py-2.5 px-3 rounded-xl text-sm font-medium border transition-all cursor-pointer text-center
                          ${selected 
                            ? 'border-primary bg-primary/10 text-primary' 
                            : 'border-surface-card bg-surface-light text-text-muted hover:border-card-hover'
                          }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      <div className="flex justify-center">
        <div className="flex flex-col items-center gap-2">
          <button
            onClick={onContinue}
            disabled={!allAnswered}
            className={`px-8 py-3 rounded-xl font-semibold text-lg transition-all duration-200 cursor-pointer
              ${allAnswered 
                ? 'bg-primary hover:bg-primary-dark text-white shadow-lg shadow-primary/30' 
                : 'bg-surface-card text-text-muted cursor-not-allowed'
              }`}
          >
            Continue
          </button>
          <span className="text-xs text-text-muted">{allAnswered ? nextLabel : 'Answer all required questions'}</span>
        </div>
      </div>
    </motion.div>
  );
}
