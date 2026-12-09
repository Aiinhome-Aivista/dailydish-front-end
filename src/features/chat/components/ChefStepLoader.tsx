import React, { useState, useEffect, useId } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export type ChefStep = 1 | 2 | 3 | 4 | 5;

interface StepConfig {
  id: ChefStep;
  label: string;
  caption: string;
}

export const CHEF_STEPS: StepConfig[] = [
  { id: 1, label: 'Ingredients', caption: 'Gathering your ingredients' },
  { id: 2, label: 'Quantities', caption: 'Checking exact portions' },
  { id: 3, label: 'Cuisine', caption: 'Matching cuisine & spices' },
  { id: 4, label: 'Preferences', caption: 'Setting servings & cooking time' },
  { id: 5, label: 'Generate', caption: 'Ready to generate your recipe!' },
];

interface ChefStepLoaderProps {
  activeStep?: ChefStep;
  compact?: boolean;
  autoPlayIntervalMs?: number;
  sizeClassName?: string;
}

/** Draws a sleeve connected cleanly to the shoulder with an outer border + inner fill. */
const ConnectedSleeve: React.FC<{ d: string }> = ({ d }) => (
  <g>
    <path d={d} stroke="#a8a29e" strokeWidth="18.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <path d={d} stroke="#fafaf9" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </g>
);

export const ChefStepLoader: React.FC<ChefStepLoaderProps> = ({
  activeStep: controlledStep,
  compact = false,
  autoPlayIntervalMs = 2400,
  sizeClassName,
}) => {
  const [internalStep, setInternalStep] = useState<ChefStep>(1);
  const currentStep = controlledStep ?? internalStep;
  const currentData = CHEF_STEPS.find((s) => s.id === currentStep) || CHEF_STEPS[0];

  useEffect(() => {
    if (controlledStep !== undefined) return;
    const timer = setInterval(() => {
      setInternalStep((prev) => (prev === 5 ? 1 : ((prev + 1) as ChefStep)));
    }, autoPlayIntervalMs);
    return () => clearInterval(timer);
  }, [controlledStep, autoPlayIntervalMs]);

  const uid = useId().replace(/:/g, '');
  const circleBgId = `circleBg-${uid}`;
  const skin3DId = `skin3D-${uid}`;
  const hair3DId = `hair3D-${uid}`;
  const hat3DId = `hat3D-${uid}`;
  const coat3DId = `coat3D-${uid}`;
  const gold3DId = `gold3D-${uid}`;
  const badgeClipId = `badgeClip-${uid}`;

  const svgElement = (
    <div className={`relative shrink-0 ${sizeClassName || (compact ? 'w-16 h-16' : 'w-52 h-52')}`}>
      <svg
        viewBox="0 0 280 280"
        className="w-full h-full overflow-visible"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id={circleBgId} cx="40%" cy="32%" r="72%">
            <stop offset="0%" stopColor="#fff7ed" />
            <stop offset="55%" stopColor="#fed7aa" />
            <stop offset="100%" stopColor="#fb923c" />
          </radialGradient>
          <radialGradient id={skin3DId} cx="35%" cy="30%" r="75%">
            <stop offset="0%" stopColor="#fff1e6" />
            <stop offset="55%" stopColor="#f6c3a5" />
            <stop offset="100%" stopColor="#e09f7d" />
          </radialGradient>
          <linearGradient id={hair3DId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#7c4a2d" />
            <stop offset="55%" stopColor="#5c341d" />
            <stop offset="100%" stopColor="#3b1f0e" />
          </linearGradient>
          <linearGradient id={hat3DId} x1="20%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="70%" stopColor="#f5f5f4" />
            <stop offset="100%" stopColor="#e7e5e4" />
          </linearGradient>
          <linearGradient id={coat3DId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="75%" stopColor="#fafaf9" />
            <stop offset="100%" stopColor="#e7e5e4" />
          </linearGradient>
          <linearGradient id={gold3DId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="60%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
          <clipPath id={badgeClipId}>
            <circle cx="140" cy="140" r="126" />
          </clipPath>
        </defs>

        {/* Clean Subtle Dashed Ring */}
        <circle
          cx="140"
          cy="140"
          r="132"
          fill="none"
          stroke="#f97316"
          strokeWidth="4"
          strokeDasharray="8 6"
          opacity="0.9"
        />

        {/* Main Circular Warm Contrast Backdrop */}
        <circle cx="140" cy="140" r="126" fill={`url(#${circleBgId})`} stroke="#ea580c" strokeOpacity="0.45" strokeWidth="2.5" />

        <g clipPath={`url(#${badgeClipId})`}>
          {/* Base Chef Lady Body + Head + Braid + Hat */}
          <motion.g
            animate={{ y: currentStep === 5 ? [0, -2, 0] : [0, -1.2, 0] }}
            transition={{ duration: currentStep === 5 ? 1.1 : 2.6, repeat: Infinity, ease: 'easeInOut' }}
          >
            {/* Double-Breasted 3D Chef Coat with Explicit Shoulders */}
            <path
              d="M114 170 L82 186 C74 202, 74 236, 74 268 H206 C206 236, 206 202, 198 186 L166 170 Z"
              fill={`url(#${coat3DId})`}
              stroke="#a8a29e"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path d="M135 178 L135 268" stroke="#e11d48" strokeWidth="2.4" opacity="0.8" />

            {/* Red/Coral Coat Buttons */}
            <circle cx="123" cy="236" r="3.6" fill="#e11d48" />
            <circle cx="123" cy="252" r="3.6" fill="#e11d48" />
            <circle cx="155" cy="236" r="3.6" fill="#e11d48" />
            <circle cx="155" cy="252" r="3.6" fill="#e11d48" />

            {/* Folded Red/Orange Neckerchief */}
            <path
              d="M114 166 Q140 183 166 166 L159 178 Q140 190 121 178 Z"
              fill="#ea580c"
            />

            {/* Neck */}
            <rect x="128" y="149" width="24" height="22" rx="9" fill={`url(#${skin3DId})`} />

            {/* Back Hair */}
            <ellipse cx="140" cy="108" rx="46" ry="43" fill={`url(#${hair3DId})`} />

            {/* Side Braid Over Right Shoulder (viewer's left) */}
            <g>
              <ellipse cx="101" cy="142" rx="10" ry="9" fill={`url(#${hair3DId})`} />
              <ellipse cx="103" cy="158" rx="9" ry="8.5" fill={`url(#${hair3DId})`} />
              <ellipse cx="106" cy="173" rx="8" ry="7.5" fill={`url(#${hair3DId})`} />
              <circle cx="108" cy="182" r="3.8" fill="#ea580c" />
            </g>

            {/* Ears */}
            <ellipse cx="96" cy="116" rx="6" ry="9" fill={`url(#${skin3DId})`} />
            <ellipse cx="184" cy="116" rx="6" ry="9" fill={`url(#${skin3DId})`} />

            {/* Soft 3D Face */}
            <ellipse cx="140" cy="115" rx="41" ry="42" fill={`url(#${skin3DId})`} />

            {/* Rosy 3D Cheeks */}
            <ellipse cx="111" cy="127" rx="8" ry="4.5" fill="#fb7185" opacity="0.35" />
            <ellipse cx="169" cy="127" rx="8" ry="4.5" fill="#fb7185" opacity="0.35" />

            {/* Neat Parted Bangs */}
            <path
              d="M99 98 C110 76, 170 76, 181 98 C163 87, 117 87, 99 98 Z"
              fill={`url(#${hair3DId})`}
            />

            {/* Eyebrows */}
            {currentStep === 2 ? (
              <>
                <path d="M114 102 Q122 98 130 101" stroke="#3b1f0e" strokeWidth="2.8" strokeLinecap="round" fill="none" />
                <path d="M150 97 Q159 91 167 97" stroke="#3b1f0e" strokeWidth="2.8" strokeLinecap="round" fill="none" />
              </>
            ) : (
              <>
                <path d="M114 100 Q122 96 130 100" stroke="#3b1f0e" strokeWidth="2.6" strokeLinecap="round" fill="none" />
                <path d="M150 100 Q158 96 166 100" stroke="#3b1f0e" strokeWidth="2.6" strokeLinecap="round" fill="none" />
              </>
            )}

            {/* Natural Almond 3D Eyes (White Sclera + Iris + Upper Eyelash) */}
            {currentStep === 3 ? (
              <>
                <path d="M114 114 Q122 106 130 114" stroke="#292524" strokeWidth="3.2" strokeLinecap="round" fill="none" />
                <path d="M150 114 Q158 106 166 114" stroke="#292524" strokeWidth="3.2" strokeLinecap="round" fill="none" />
              </>
            ) : (
              <motion.g
                style={{ transformOrigin: '140px 113px' }}
                animate={{ scaleY: [1, 1, 0.08, 1, 1] }}
                transition={{ duration: 4, repeat: Infinity, times: [0, 0.45, 0.48, 0.52, 1] }}
              >
                {/* Left Eye */}
                <ellipse cx="122" cy="113" rx="8.5" ry="7" fill="#ffffff" />
                <circle cx={currentStep === 4 ? 124 : 122} cy="113" r="4.6" fill="#292524" />
                <circle cx={currentStep === 4 ? 125.5 : 123.5} cy="111.5" r="1.6" fill="#ffffff" />
                <path d="M113 111 Q122 104 131 111" stroke="#292524" strokeWidth="2.4" strokeLinecap="round" fill="none" />

                {/* Right Eye */}
                <ellipse cx="158" cy="113" rx="8.5" ry="7" fill="#ffffff" />
                <circle cx={currentStep === 4 ? 160 : 158} cy="113" r="4.6" fill="#292524" />
                <circle cx={currentStep === 4 ? 161.5 : 159.5} cy="111.5" r="1.6" fill="#ffffff" />
                <path d="M149 111 Q158 104 167 111" stroke="#292524" strokeWidth="2.4" strokeLinecap="round" fill="none" />
              </motion.g>
            )}

            {/* Step-Wise Mouth */}
            {currentStep === 1 || currentStep === 5 ? (
              <path
                d="M127 132 Q140 146 153 132 Z"
                fill="#be123c"
                stroke="#881337"
                strokeWidth="1.4"
              />
            ) : currentStep === 4 ? (
              <ellipse cx="140" cy="136" rx="4.5" ry="3.5" fill="#be123c" />
            ) : (
              <path
                d="M129 135 Q140 142 151 135"
                fill="none"
                stroke="#9a3412"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            )}

            {/* Compact Proportional 3D White Chef Hat */}
            <path
              d="M105 82 C90 68, 97 42, 120 45 C126 30, 154 30, 160 45 C183 42, 190 68, 175 82 Z"
              fill={`url(#${hat3DId})`}
              stroke="#a8a29e"
              strokeWidth="2.4"
            />
            <rect
              x="108"
              y="74"
              width="64"
              height="12"
              rx="5"
              fill="#f5f5f4"
              stroke="#a8a29e"
              strokeWidth="1.8"
            />
          </motion.g>

          {/* ==================== CONNECTED MOVING ARMS & PROPS ==================== */}
          <AnimatePresence mode="wait">
            {/* STEP 1: Ingredients — Arms connected inside shoulders, lifting bowl with veggies */}
            {currentStep === 1 && (
              <motion.g
                key="step-1"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: [0, -4, 0] }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ y: { duration: 1.4, repeat: Infinity, ease: 'easeInOut' }, opacity: { duration: 0.2 } }}
              >
                <ConnectedSleeve d="M92 194 Q68 214 96 220" />
                <ConnectedSleeve d="M188 194 Q212 214 184 220" />

                <path d="M96 212 H184 C181 234, 99 234, 96 212 Z" fill="#d97706" stroke="#92400e" strokeWidth="2" />
                <circle cx="95" cy="218" r="8.5" fill={`url(#${skin3DId})`} />
                <circle cx="185" cy="218" r="8.5" fill={`url(#${skin3DId})`} />

                <motion.g animate={{ y: [0, -7, 0] }} transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}>
                  <circle cx="115" cy="202" r="10.5" fill="#ef4444" stroke="#b91c1c" strokeWidth="1.2" />
                  <path d="M111 192 L115 196 L119 192" stroke="#16a34a" strokeWidth="2.5" fill="none" />
                </motion.g>
                <motion.g animate={{ y: [0, -8, 0] }} transition={{ duration: 1.3, delay: 0.2, repeat: Infinity, ease: 'easeInOut' }}>
                  <polygon points="140,192 147,212 133,212" fill="#f97316" />
                  <path d="M140 192 L136 186 M140 192 L144 186" stroke="#16a34a" strokeWidth="2.5" />
                </motion.g>
                <motion.g animate={{ y: [0, -6, 0] }} transition={{ duration: 1.15, delay: 0.35, repeat: Infinity, ease: 'easeInOut' }}>
                  <circle cx="164" cy="202" r="9" fill="#22c55e" />
                  <circle cx="170" cy="204" r="6.5" fill="#16a34a" />
                </motion.g>
              </motion.g>
            )}

            {/* STEP 2: Quantities — Left arm holding golden bowl, Right arm scooping spoon up/down */}
            {currentStep === 2 && (
              <motion.g
                key="step-2"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
              >
                <ConnectedSleeve d="M92 194 Q68 216 96 220" />
                <path d="M92 212 H148 C145 232, 95 232, 92 212 Z" fill={`url(#${gold3DId})`} stroke="#b45309" strokeWidth="2" />
                <circle cx="93" cy="218" r="8.5" fill={`url(#${skin3DId})`} />

                <motion.g
                  animate={{ rotate: [-6, 8, -6] }}
                  transition={{ duration: 1.3, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ transformOrigin: '188px 194px' }}
                >
                  <ConnectedSleeve d="M188 194 Q212 212 186 220" />
                  <rect x="150" y="216" width="40" height="6.5" rx="3" transform="rotate(-15 150 216)" fill={`url(#${gold3DId})`} />
                  <ellipse cx="147" cy="220" rx="11" ry="7.5" fill={`url(#${gold3DId})`} stroke="#b45309" strokeWidth="1.5" />
                  <circle cx="185" cy="218" r="8.5" fill={`url(#${skin3DId})`} />
                </motion.g>
              </motion.g>
            )}

            {/* STEP 3: Cuisine — Left arm holding spice jar, Right arm waving near rising steam */}
            {currentStep === 3 && (
              <motion.g
                key="step-3"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <motion.path
                  d="M210 156 Q202 138 214 122 T210 96"
                  fill="none"
                  stroke="#eab308"
                  strokeWidth="4"
                  strokeLinecap="round"
                  animate={{ y: [6, -10], opacity: [0, 1, 0] }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
                />
                <motion.path
                  d="M226 160 Q236 142 222 126 T226 100"
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  animate={{ y: [6, -10], opacity: [0, 1, 0] }}
                  transition={{ duration: 1.6, delay: 0.5, repeat: Infinity, ease: 'easeOut' }}
                />

                <ConnectedSleeve d="M92 194 Q70 216 96 218" />
                <rect x="94" y="196" width="26" height="32" rx="5" fill="#ea580c" stroke="#9a3412" strokeWidth="2" />
                <rect x="97" y="189" width="20" height="7" rx="2.5" fill="#fde047" />
                <circle cx="93" cy="212" r="8.5" fill={`url(#${skin3DId})`} />

                <motion.g
                  animate={{ rotate: [-6, 7, -6] }}
                  transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ transformOrigin: '188px 194px' }}
                >
                  <ConnectedSleeve d="M188 194 Q214 178 206 160" />
                  <circle cx="205" cy="158" r="8.5" fill={`url(#${skin3DId})`} />
                </motion.g>
              </motion.g>
            )}

            {/* STEP 4: Preferences — Connected arms holding 3D Kitchen Timer */}
            {currentStep === 4 && (
              <motion.g
                key="step-4"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1, rotate: [-2, 2, -2] }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ rotate: { duration: 1.8, repeat: Infinity, ease: 'easeInOut' }, opacity: { duration: 0.2 } }}
                style={{ transformOrigin: '140px 206px' }}
              >
                <ConnectedSleeve d="M92 194 Q72 214 106 212" />
                <ConnectedSleeve d="M188 194 Q208 214 174 212" />

                <circle cx="140" cy="208" r="28" fill="#ffffff" stroke="#ea580c" strokeWidth="4.5" />
                <circle cx="140" cy="208" r="3.5" fill="#1c1917" />
                <line x1="140" y1="208" x2="153" y2="208" stroke="#ea580c" strokeWidth="3" strokeLinecap="round" />
                <motion.line
                  x1="140"
                  y1="208"
                  x2="140"
                  y2="188"
                  stroke="#1c1917"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
                  style={{ transformOrigin: '140px 208px' }}
                />

                <circle cx="106" cy="212" r="8.5" fill={`url(#${skin3DId})`} />
                <circle cx="174" cy="212" r="8.5" fill={`url(#${skin3DId})`} />
              </motion.g>
            )}

            {/* STEP 5: Cook! — Both connected arms tossing frying pan + jumping veggies */}
            {currentStep === 5 && (
              <motion.g
                key="step-5"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <motion.ellipse
                  cx="140"
                  cy="230"
                  rx="42"
                  ry="11"
                  fill="#facc15"
                  animate={{ opacity: [0.4, 0.95, 0.4], scale: [0.95, 1.08, 0.95] }}
                  transition={{ duration: 0.8, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ transformOrigin: '140px 230px' }}
                />

                <motion.circle
                  cx="120"
                  cy="196"
                  r="7.5"
                  fill="#ef4444"
                  animate={{ y: [0, -20, 0] }}
                  transition={{ duration: 0.75, repeat: Infinity, ease: 'easeOut' }}
                />
                <motion.circle
                  cx="140"
                  cy="192"
                  r="7"
                  fill="#f97316"
                  animate={{ y: [0, -24, 0] }}
                  transition={{ duration: 0.75, delay: 0.18, repeat: Infinity, ease: 'easeOut' }}
                />
                <motion.circle
                  cx="160"
                  cy="196"
                  r="7.5"
                  fill="#22c55e"
                  animate={{ y: [0, -18, 0] }}
                  transition={{ duration: 0.75, delay: 0.32, repeat: Infinity, ease: 'easeOut' }}
                />

                <motion.g
                  animate={{ y: [0, -5, 0], rotate: [-3, 3, -3] }}
                  transition={{ duration: 0.75, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ transformOrigin: '140px 204px' }}
                >
                  <ConnectedSleeve d="M92 194 Q70 216 96 216" />
                  <ConnectedSleeve d="M188 194 Q210 216 184 216" />
                  <line x1="170" y1="212" x2="196" y2="204" stroke="#7c2d12" strokeWidth="7" strokeLinecap="round" />
                  <path d="M96 208 H172 C169 230, 99 230, 96 208 Z" fill="#1c1917" stroke="#44403c" strokeWidth="2.5" />
                  <circle cx="95" cy="216" r="8.5" fill={`url(#${skin3DId})`} />
                  <circle cx="185" cy="214" r="8.5" fill={`url(#${skin3DId})`} />
                </motion.g>
              </motion.g>
            )}
          </AnimatePresence>
        </g>
      </svg>
    </div>
  );

  if (compact) {
    return svgElement;
  }

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-[#fdf8f4] rounded-3xl shadow-xl border border-orange-100 max-w-sm mx-auto space-y-4">
      {svgElement}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentData.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
          className="px-4 py-1.5 rounded-full bg-white border border-[#ea580c]/30 shadow-xs text-sm font-semibold text-[#3B281E] text-center"
        >
          {currentData.caption}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default ChefStepLoader;
