import React from 'react';
import { motion } from 'framer-motion';
import { Check, ShoppingBasket, Scale, Globe2, Clock, Sparkles } from 'lucide-react';
import type { ChefStage } from './ChefStageAnimation';

interface ChatProgressStepperProps {
  currentStage: ChefStage;
}

const STEPS: Array<{ key: ChefStage; label: string; icon: React.ReactNode }> = [
  { key: 'ingredients', label: 'Ingredients', icon: <ShoppingBasket className="w-3.5 h-3.5" /> },
  { key: 'quantity', label: 'Quantities', icon: <Scale className="w-3.5 h-3.5" /> },
  { key: 'cuisine', label: 'Cuisine', icon: <Globe2 className="w-3.5 h-3.5" /> },
  { key: 'preferences', label: 'Preferences', icon: <Clock className="w-3.5 h-3.5" /> },
  { key: 'cooking', label: 'Generate', icon: <Sparkles className="w-3.5 h-3.5" /> },
];

export const ChatProgressStepper: React.FC<ChatProgressStepperProps> = ({ currentStage }) => {
  const normalizedStage = currentStage === 'typing' ? 'ingredients' : currentStage;
  const activeIdx = Math.max(
    0,
    STEPS.findIndex((s) => s.key === normalizedStage)
  );

  return (
    <div className="px-4 py-2.5 bg-[#FFFBF5]/90 border-b border-[#E85D04]/10 flex items-center justify-between gap-1 overflow-x-auto no-scrollbar">
      {STEPS.map((step, idx) => {
        const isCompleted = idx < activeIdx;
        const isActive = idx === activeIdx;

        return (
          <React.Fragment key={step.key}>
            <div className="flex items-center gap-1.5 shrink-0">
              <motion.div
                animate={isActive ? { scale: [1, 1.08, 1] } : {}}
                transition={{ duration: 1.6, repeat: Infinity }}
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                  isCompleted
                    ? 'bg-emerald-500 text-white'
                    : isActive
                    ? 'bg-[#E85D04] text-white shadow-sm shadow-[#E85D04]/40'
                    : 'bg-[#F3DFCE]/70 text-[#9C6644]'
                }`}
              >
                {isCompleted ? <Check className="w-3.5 h-3.5 stroke-[2.5]" /> : step.icon}
              </motion.div>
              <span
                className={`text-[11px] font-bold hidden sm:inline ${
                  isCompleted
                    ? 'text-emerald-700'
                    : isActive
                    ? 'text-[#E85D04]'
                    : 'text-[#9C6644]/70'
                }`}
              >
                {step.label}
              </span>
            </div>

            {idx < STEPS.length - 1 && (
              <div className="flex-1 h-0.5 min-w-[12px] bg-[#F3DFCE] rounded-full overflow-hidden">
                <motion.div
                  initial={false}
                  animate={{ width: isCompleted ? '100%' : '0%' }}
                  transition={{ duration: 0.35 }}
                  className="h-full bg-emerald-500"
                />
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

export default ChatProgressStepper;
