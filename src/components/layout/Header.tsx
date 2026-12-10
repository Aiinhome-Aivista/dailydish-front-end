import { useState } from 'react';
import { useAuth } from '../../features/auth/hooks/useAuth';
import LogOutModal from '../modal/pages/LogOutModal';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';

interface HeaderProps {
  onMenuClick: () => void;
  className?: string;
  currentDate?: Date;
  viewMode?: 'week' | 'month';
  onPrev?: () => void;
  onNext?: () => void;
  onViewChange?: (mode: 'week' | 'month') => void;
  onToday?: () => void;
}

const Header = ({ onMenuClick, className = '', currentDate, viewMode, onPrev, onNext, onViewChange, onToday }: HeaderProps) => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const isMealPlan = location.pathname === '/meal-plan';
  const isSharePage = location.pathname === '/share-masterpiece';

  const handleLogoutClick = () => {
    setIsLogoutModalOpen(true);
  };

  const handleConfirmLogout = () => {
    setIsLogoutModalOpen(false);
    logout();
    navigate("/");
  };

  const handleCloseModal = () => {
    setIsLogoutModalOpen(false);
  };

  return (
    <>
      <header className={`w-full min-h-14 md:h-16 shrink-0 bg-brand-light flex items-center justify-between gap-2 sticky top-0 z-30 py-2 md:py-0 px-4 md:px-6 ${className}`}>
        <div className="flex items-center gap-4">
          {/* Mobile Menu Trigger */}
          <button
            onClick={onMenuClick}
            className="p-2 -ml-2 text-brand-dark hover:bg-brand-light/50 rounded-lg md:hidden cursor-pointer"
          >
            <span className="material-symbols-outlined">menu</span>
          </button>
        </div>

        {/* Meal Plan Controls - Only visible on /meal-plan */}
        {isMealPlan && (
          <div className="flex-1 flex flex-col sm:flex-row items-center gap-2 md:gap-4 min-w-0 animate-in fade-in zoom-in duration-300">
            <div className="flex items-center gap-1.5 sm:gap-4">
              <button
                onClick={onPrev}
                className="hover:bg-black/10 rounded-full p-1 transition-colors cursor-pointer"
              >
                <ChevronLeft size={18} className="text-brand-dark sm:w-5 sm:h-5" />
              </button>
              <h2 className="text-sm sm:text-xl font-bold text-brand-dark min-w-0 sm:min-w-[150px] text-center whitespace-nowrap">
                {currentDate?.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </h2>
              <button
                onClick={onNext}
                className="hover:bg-black/10 rounded-full p-1 transition-colors cursor-pointer"
              >
                <ChevronRight size={18} className="text-brand-dark sm:w-5 sm:h-5" />
              </button>
            </div>

            <motion.div layout className="flex bg-[#23191514] rounded-full p-1 sm:p-1.5">
              {viewMode === 'week' ? (
                <>
                  <motion.button
                    layout
                    onClick={() => onViewChange?.('week')}
                    className="px-3 sm:px-4 py-1 sm:py-1.5 rounded-full text-xs sm:text-sm font-bold bg-[#9C6644] text-white shadow-md transition-all cursor-pointer"
                  >
                    Week
                  </motion.button>
                  <motion.button
                    layout
                    onClick={() => onViewChange?.('month')}
                    className="px-3 sm:px-4 py-1 sm:py-1.5 rounded-full text-xs sm:text-sm font-bold text-[#231915] hover:bg-black/5 transition-all cursor-pointer"
                  >
                    Month
                  </motion.button>
                </>
              ) : (
                <>
                  <motion.button
                    layout
                    onClick={() => onViewChange?.('month')}
                    className="px-3 sm:px-4 py-1 sm:py-1.5 rounded-full text-xs sm:text-sm font-bold bg-[#9C6644] text-white shadow-md transition-all cursor-pointer"
                  >
                    Month
                  </motion.button>
                  <motion.button
                    layout
                    onClick={() => onViewChange?.('week')}
                    className="px-3 sm:px-4 py-1 sm:py-1.5 rounded-full text-xs sm:text-sm font-bold text-[#231915] hover:bg-black/5 transition-all cursor-pointer"
                  >
                    Week
                  </motion.button>
                </>
              )}
            </motion.div>
            <div className='flex justify-end flex-1 pr-4'>
              <button
                onClick={onToday}
                className="hidden md:flex items-center gap-2 border border-brand-dark cursor-pointer text-[#231915] px-4 py-1.5 rounded-full text-sm font-bold transition-colors"
              >
                <span className="bg-[#9C6644] text-white w-7 h-7 flex items-center justify-center text-xs rounded-full">{new Date().getDate()}</span>
                Today
              </button>
            </div>


          </div>
        )}
        {isSharePage && (
          <div className="flex-1 flex-col items-center gap-1 min-w-0 animate-in fade-in zoom-in duration-300">
            <h2 className="text-base sm:text-xl font-bold text-brand-dark cursor-pointer truncate" onClick={() => navigate("/meal-plan")}>Share Your Masterpiece</h2>
            <p className='text-[11px] sm:text-xs font-medium text-brand-dark truncate'>Inspire the community with your culinary creation.</p>
          </div>
        )}


        <div className="flex items-center gap-2 sm:gap-3 shrink-0">

          <button
            type="button"
            onClick={() => setIsProfileOpen((prev) => !prev)}
            onBlur={() => setIsProfileOpen(false)}
            title={user?.username || "User"}
            aria-label={user?.username || "User profile"}
            className={`flex group items-center h-9 md:h-10 rounded-full transition-all duration-500 ease-in-out cursor-pointer overflow-hidden shadow-sm hover:shadow-md ${
              isProfileOpen
                ? 'bg-brand-dark max-w-50'
                : 'bg-brand-accent hover:bg-brand-dark max-w-9 md:max-w-10 hover:max-w-50'
            }`}
          >
            <div className="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center shrink-0">
              <span className={`material-symbols-outlined text-[20px] md:text-[22px] transition-colors duration-300 ${
                isProfileOpen ? 'text-white' : 'text-brand-dark group-hover:text-white'
              }`}>face</span>
            </div>

            <span className={`text-white text-sm font-bold whitespace-nowrap transition-opacity duration-300 pr-4 ${
              isProfileOpen ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
            }`}>
              {user?.username || "User"}
            </span>
          </button>

          <button
            onClick={handleLogoutClick}
            className="group flex items-center h-9 md:h-10 bg-brand-accent hover:bg-brand-dark rounded-full transition-all duration-500 ease-in-out max-w-9 md:max-w-10 hover:max-w-30 cursor-pointer overflow-hidden shadow-sm hover:shadow-md"
          >
            <div className="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[19px] text-brand-dark group-hover:text-white transition-colors">logout</span>
            </div>
            <span className="text-white font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300 pr-4">
              Logout
            </span>
          </button>
        </div>
      </header>

      <LogOutModal
        isOpen={isLogoutModalOpen}
        onClose={handleCloseModal}
        onConfirm={handleConfirmLogout}
      />
    </>
  );
};


export default Header;