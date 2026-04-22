import { motion } from 'framer-motion';
import { 
  Users, CalendarClock, FileText, Receipt, 
  MessageSquare, PenTool, Star, BarChart3, Check
} from 'lucide-react';
import type { Purpose } from '../lib/questions';
import { PURPOSES } from '../lib/questions';

const ICON_MAP: Record<string, React.ElementType> = {
  Users, CalendarClock, FileText, Receipt,
  MessageSquare, PenTool, Star, BarChart3,
};

interface Step1PurposeProps {
  selected: Purpose[];
  onToggle: (id: Purpose) => void;
  onContinue: () => void;
}

export default function Step1Purpose({ selected, onToggle, onContinue }: Step1PurposeProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="w-full max-w-3xl mx-auto"
    >
      <h2 className="text-3xl font-bold text-text mb-2 text-center">What should your AI agents handle?</h2>
      <p className="text-text-muted text-center mb-8">Select all that apply. We will build your team from what you choose.</p>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        {PURPOSES.map((card) => {
          const isSelected = selected.includes(card.id);
          const Icon = ICON_MAP[card.icon];
          return (
            <button
              key={card.id}
              onClick={() => onToggle(card.id)}
              className={`relative flex items-start gap-4 p-5 rounded-2xl border-2 text-left transition-all duration-200 cursor-pointer
                ${isSelected 
                  ? 'border-primary bg-primary/10 shadow-lg shadow-primary/20' 
                  : 'border-surface-card bg-surface-light hover:border-card-hover hover:bg-card-hover/30'
                }`}
            >
              {isSelected && (
                <div className="absolute top-3 right-3 w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                  <Check size={14} className="text-white" />
                </div>
              )}
              <div className={`p-3 rounded-xl ${isSelected ? 'bg-primary text-white' : 'bg-surface-card text-text-muted'}`}>
                <Icon size={22} />
              </div>
              <div>
                <h3 className={`font-semibold text-lg mb-1 ${isSelected ? 'text-primary' : 'text-text'}`}>{card.label}</h3>
                <p className="text-sm text-text-muted leading-relaxed">{card.description}</p>
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex justify-center">
        <button
          onClick={onContinue}
          disabled={selected.length === 0}
          className={`px-8 py-3 rounded-xl font-semibold text-lg transition-all duration-200
            ${selected.length > 0 
              ? 'bg-primary hover:bg-primary-dark text-white shadow-lg shadow-primary/30 cursor-pointer'
              : 'bg-surface-card text-text-muted cursor-not-allowed'
            }`}
        >
          Continue
        </button>
      </div>
    </motion.div>
  );
}
