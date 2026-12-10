import React from 'react';

interface BrandNameProps {
  /**
   * 'light' = dark primary + burnt-orange accent (light/ivory backgrounds)
   * 'dark' = warm-cream primary + amber-orange accent (dark/glass backgrounds)
   * 'overlay' = crisp white primary + soft-cream accent (orange transition background)
   */
  variant?: 'light' | 'dark' | 'overlay';
  className?: string;
}

/** Two-tone wordmark for MyDishWizard matching the Warm Ivory & Burnt Orange theme. */
const BrandName: React.FC<BrandNameProps> = ({ variant = 'light', className = '' }) => {
  const primaryColor =
    variant === 'light' ? 'text-brand-dark' : variant === 'dark' ? 'text-[#FFF0E5]' : 'text-white';
  const accentColor =
    variant === 'light' ? 'text-[#E85D04]' : variant === 'dark' ? 'text-[#F48C06]' : 'text-[#FFE8D6]';

  return (
    <span className={`font-bold tracking-tight inline-flex items-baseline ${className}`}>
      <span className={primaryColor}>MyDish</span>
      <span className={accentColor}>Wizard</span>
    </span>
  );
};

export default BrandName;
