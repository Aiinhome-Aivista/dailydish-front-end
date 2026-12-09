import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Flame } from 'lucide-react';
import { ChefStageAnimation, type ChefStage } from './ChefStageAnimation';
import type { CollectedData } from '../../pantry/types/recipeConfigurationChat';

interface LiveKitchenBannerProps {
  stage: ChefStage;
  isTyping: boolean;
  collectedData?: CollectedData;
}

const STAGE_MESSAGES: Record<ChefStage, { title: string; subtitle: string }> = {
  ingredients: {
    title: 'Gathering your ingredients',
    subtitle: 'Tell me what is in your kitchen today!',
  },
  quantity: {
    title: 'Checking exact portions',
    subtitle: 'Confirming quantities for accurate cooking steps.',
  },
  cuisine: {
    title: 'Matching cuisine & spices',
    subtitle: 'Picking the best flavor profile for your dish.',
  },
  preferences: {
    title: 'Setting servings & cooking time',
    subtitle: 'Customizing the meal to fit your schedule.',
  },
  cooking: {
    title: 'Ready to generate!',
    subtitle: 'Hit Generate Recipe to create your custom menu.',
  },
  typing: {
    title: 'Dr. Foodie is preparing...',
    subtitle: 'Analyzing your input in the kitchen.',
  },
};

export const LiveKitchenBanner: React.FC<LiveKitchenBannerProps> = ({
  stage,
  isTyping,
}) => {
  const activeStage: ChefStage = isTyping ? 'typing' : stage;
  const info = STAGE_MESSAGES[activeStage] || STAGE_MESSAGES.ingredients;

  return (
    <div className="mx-4 mt-2.5 mb-1 px-3.5 py-2.5 rounded-2xl bg-gradient-to-r from-[#FFF4EC] via-[#FFFBF5] to-[#FFF0E5] border border-[#E85D04]/20 shadow-sm flex items-center gap-3.5">
      {/* Left-Side Step-Wise Animated 3D Chef Lady */}
      <ChefStageAnimation stage={activeStage} size="md" />

      {/* Clean Step Title & Subtitle */}
      <div className="flex-1 min-w-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeStage}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#3B281E]">
              {stage === 'cooking' && !isTyping ? (
                <Flame className="w-3.5 h-3.5 text-[#E85D04] shrink-0" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 text-[#F48C06] shrink-0" />
              )}
              <span className="truncate">{info.title}</span>
            </div>
            <p className="text-[11px] text-[#9C6644] truncate">{info.subtitle}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default LiveKitchenBanner;
