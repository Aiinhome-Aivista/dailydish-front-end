import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Utensils } from 'lucide-react';
import { ChefStepLoader } from './ChefStepLoader';

const MENU_STATUSES = [
  'Reviewing your selected ingredients & quantities...',
  'Matching dishes to your cuisine & spice profile...',
  'Adjusting portions, prep steps & cooking time...',
  'Putting together your personalized dish menu...',
];

export const CookingLoader: React.FC<{ subtitle?: string }> = ({ subtitle }) => {
  const [statusIdx, setStatusIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStatusIdx((prev) => (prev + 1) % MENU_STATUSES.length);
    }, 2600);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="w-full max-w-md mx-auto my-8 p-8 rounded-3xl bg-[#FFFBF5]/95 backdrop-blur-xl border border-[#E85D04]/20 shadow-xl text-center space-y-6">
      {/* Animated Chef Cooking Stage */}
      <div className="relative w-32 h-32 mx-auto">
        {/* Rising steam particles */}
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10, x: (i - 1) * 14 }}
            animate={{
              opacity: [0, 0.75, 0],
              y: [-4, -28],
              x: [(i - 1) * 14, (i - 1) * 18 + (i % 2 === 0 ? 4 : -4)],
            }}
            transition={{
              duration: 1.8,
              repeat: Infinity,
              delay: i * 0.45,
              ease: 'easeOut',
            }}
            className="absolute -top-3 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-amber-300/70 blur-[1px]"
          />
        ))}

        {/* Pulsing warm glow ring */}
        <motion.div
          animate={{ scale: [1, 1.06, 1], opacity: [0.5, 0.9, 0.5] }}
          transition={{ duration: 1.6, repeat: Infinity }}
          className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#E85D04]/30 via-[#FACC15]/30 to-[#F48C06]/30 blur-md"
        />

        {/* Auto-Playing 5-Step 3D Chef Step Loader */}
        <div className="relative w-full h-full flex items-center justify-center">
          <ChefStepLoader compact sizeClassName="w-32 h-32" autoPlayIntervalMs={2200} />
        </div>
      </div>

      {/* Title */}
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF0E5] text-[#E85D04] text-xs font-bold">
          <Utensils className="w-3.5 h-3.5" />
          Dr. Foodie&apos;s Recipe Desk
        </div>
        <h3 className="text-xl font-bold text-[#231915]">
          Curating your custom menu
        </h3>
        {subtitle && (
          <p className="text-xs text-[#9C6644] font-medium">{subtitle}</p>
        )}
      </div>

      {/* Rotating Zomato-style Live Status */}
      <div className="h-6 flex items-center justify-center overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.p
            key={statusIdx}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
            className="text-sm font-semibold text-[#6B5344]"
          >
            {MENU_STATUSES[statusIdx]}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* Smooth Indeterminate Progress Bar */}
      <div className="w-full h-2 rounded-full bg-[#F3DFCE] overflow-hidden">
        <motion.div
          animate={{ x: ['-100%', '100%'] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          className="w-1/2 h-full rounded-full bg-gradient-to-r from-[#E85D04] via-[#FACC15] to-[#F48C06]"
        />
      </div>
    </div>
  );
};

export default CookingLoader;
