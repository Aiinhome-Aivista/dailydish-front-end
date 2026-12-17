import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Soup, ChefHat, Utensils, Flame, Salad } from "lucide-react";

const DISH_ICONS = [
  { Icon: Soup, label: "Simmering flavors..." },
  { Icon: ChefHat, label: "Prepping your kitchen..." },
  { Icon: Utensils, label: "Setting the table..." },
  { Icon: Flame, label: "Warming up the stove..." },
  { Icon: Salad, label: "Selecting fresh ingredients..." },
];

const DailyDishLoader: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % DISH_ICONS.length);
    }, 1200);
    return () => clearInterval(interval);
  }, []);

  const current = DISH_ICONS[activeIndex];
  const ActiveIcon = current.Icon;

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FFFBF5] px-6 text-center select-none">
      {/* Warm Brand Glow & Icon Ring */}
      <div className="relative flex items-center justify-center w-24 h-24 mb-6">
        <motion.div
          animate={{ scale: [1, 1.12, 1], opacity: [0.45, 0.85, 0.45] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#E85D04]/30 via-[#F48C06]/25 to-[#FACC15]/35 blur-md"
        />
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 rounded-full border-4 border-[#F3DFCE] border-t-[#E85D04] border-r-[#F48C06]"
        />
        <div className="relative w-16 h-16 rounded-full bg-[#FFF0E5] border border-[#E85D04]/20 flex items-center justify-center shadow-sm">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeIndex}
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              transition={{ duration: 0.25 }}
            >
              <ActiveIcon className="w-8 h-8 text-[#E85D04]" strokeWidth={2.2} />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Brand Name */}
      <div className="text-2xl font-extrabold tracking-tight mb-1.5">
        <span className="text-[#231915]">MyDish</span>
        <span className="text-[#E85D04]">Wizard</span>
      </div>

      {/* Dynamic Subtitle */}
      <p className="text-sm font-semibold text-[#9C6644] min-h-[1.25rem]">
        {current.label}
      </p>

      {/* Indeterminate Brand Progress Bar */}
      <div className="w-44 h-1.5 mt-5 rounded-full bg-[#F3DFCE] overflow-hidden">
        <motion.div
          animate={{ x: ["-100%", "100%"] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
          className="w-1/2 h-full rounded-full bg-gradient-to-r from-[#E85D04] via-[#FACC15] to-[#F48C06]"
        />
      </div>
    </div>
  );
};

export default DailyDishLoader;
