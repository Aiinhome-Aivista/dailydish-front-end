import React from 'react';
import { ChefStepLoader, type ChefStep } from './ChefStepLoader';

export type ChefStage =
  | 'ingredients'
  | 'quantity'
  | 'cuisine'
  | 'preferences'
  | 'cooking'
  | 'typing';

interface ChefStageAnimationProps {
  stage: ChefStage;
  size?: 'sm' | 'md' | 'lg';
}

const STAGE_TO_STEP: Record<ChefStage, ChefStep> = {
  ingredients: 1,
  quantity: 2,
  cuisine: 3,
  typing: 3,
  preferences: 4,
  cooking: 5,
};

const SIZE_CLASSES = {
  sm: 'w-16 h-16',
  md: 'w-20 h-20',
  lg: 'w-32 h-32',
};

export const ChefStageAnimation: React.FC<ChefStageAnimationProps> = ({
  stage,
  size = 'sm',
}) => {
  return (
    <ChefStepLoader
      activeStep={STAGE_TO_STEP[stage] || 1}
      compact
      sizeClassName={SIZE_CLASSES[size]}
    />
  );
};

export default ChefStageAnimation;
