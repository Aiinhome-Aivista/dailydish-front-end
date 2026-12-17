import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import Logo from '../../assets/cooker.svg';
import BrandName from '../common/BrandName';

interface SideBarProps {
  isOpen: boolean;
  onClose: () => void;
}

const NavItem = ({
  icon,
  label,
  to,
  isActive,
  isCollapsed,
  onClick,
}: {
  icon: string,
  label: string,
  to: string,
  isActive?: boolean,
  isCollapsed: boolean,
  onClick?: () => void,
}) => (
  <Link
    to={to}
    onClick={onClick}
    className={`relative group flex items-center py-3 rounded-xl transition-colors duration-150 font-bold text-sm ${isActive
      ? 'bg-[#FFF0E5] text-brand-accent border border-[#E85D04]/30 shadow-xs'
      : 'text-brand-primary hover:bg-brand-light/50 hover:text-brand-dark '
      } ${isCollapsed ? 'justify-center px-2 gap-0' : 'px-4 gap-3'}`}
  >
    <span className="material-symbols-outlined text-[24px] shrink-0">{icon}</span>
    <span
      className={`whitespace-nowrap overflow-hidden transition-[max-width,opacity] duration-200 ease-out ${
        isCollapsed ? 'max-w-0 opacity-0' : 'max-w-[160px] opacity-100'
      }`}
    >
      {label}
    </span>
    {isCollapsed && (
      <div className="absolute left-full top-1/2 -translate-y-1/2 ml-3 px-3 py-1.5 bg-[#231915] text-[#FFFBF5] text-xs font-medium rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50 pointer-events-none shadow-lg border border-[#FFF0E5]/20">
        {label}
        {/* Arrow */}
        <div className="absolute left-0 top-1/2 -translate-x-1 -translate-y-1/2 border-4 border-transparent border-r-[#231915]"></div>
      </div>
    )}
  </Link>
);

const SideBar = ({ isOpen, onClose }: SideBarProps) => {
  const location = useLocation();
  const currentPath = location.pathname;
  const [isCollapsed, setIsCollapsed] = React.useState(true);
  // On mobile drawer (isOpen), always show labels and full width even if desktop is collapsed
  const effectiveCollapsed = isCollapsed && !isOpen;

  const isChatActive = currentPath === '/recipe-configuration-chat' || currentPath === '/';
  const isMyDishActive = currentPath === '/ai-menu' || currentPath === '/recipe-details';

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`
          fixed top-0 left-0 z-50 h-full bg-brand-beige border-r border-brand-primary
          transition-[width,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] flex flex-col
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          ${effectiveCollapsed ? 'w-20' : 'w-64'}
          md:translate-x-0 md:static md:flex
        `}
      >
        {/* Logo and Title */}
        <div className={`flex items-center ${effectiveCollapsed ? 'justify-center px-3' : 'justify-between px-3'} h-14 md:h-16 bg-[#FFF0E5] shrink-0 overflow-hidden`}>
          <div className="flex items-center gap-2 min-w-0 overflow-hidden">
            <img src={Logo} alt="MyDishWizard Logo" className="w-8 h-8 object-contain shrink-0" />
            <h1
              className={`text-base font-bold whitespace-nowrap overflow-hidden transition-[max-width,opacity] duration-200 ease-out ${
                effectiveCollapsed ? 'max-w-0 opacity-0' : 'max-w-[150px] opacity-100'
              }`}
            >
              <BrandName />
            </h1>
          </div>

          {/* Mobile Close Button */}
          <button
            onClick={onClose}
            className="md:hidden p-1.5 rounded-lg text-brand-dark hover:bg-black/5 cursor-pointer"
            aria-label="Close menu"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>

          {/* Desktop Toggle Button */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className={`hidden md:block p-1 transition-colors text-brand-dark ${isCollapsed ? 'absolute -right-2 text-brand-dark top-6 cursor-pointer' : ''}`}
            title={isCollapsed ? "Expand" : "Collapse"}
          >
            <span className="material-symbols-outlined text-sm block cursor-pointer text-brand-accent">
              {isCollapsed ? 'chevron_right' : 'chevron_left'}
            </span>
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 flex flex-col px-4 py-2 overflow-y-auto">
          {/* Top Section - scrollable nav */}
          <div className={`flex-1 space-y-1 ${effectiveCollapsed ? 'overflow-visible' : 'overflow-y-auto'}`}>
            <NavItem
              icon="soup_kitchen"
              label="Dr. Foodie"
              to="/recipe-configuration-chat"
              isActive={isChatActive}
              isCollapsed={effectiveCollapsed}
              onClick={onClose}
            />
            <NavItem
              icon="award_meal"
              label="My Dish"
              to="/ai-menu"
              isActive={isMyDishActive}
              isCollapsed={effectiveCollapsed}
              onClick={onClose}
            />
            <NavItem
              icon="dine_heart"
              label="Saved Recipes"
              to="/saved-recipes"
              isActive={currentPath === '/saved-recipes'}
              isCollapsed={effectiveCollapsed}
              onClick={onClose}
            />
            <NavItem
              icon="kitchen"
              label="Meal Plan"
              to="/meal-plan"
              isActive={currentPath === '/meal-plan' || currentPath === '/share-masterpiece'}
              isCollapsed={effectiveCollapsed}
              onClick={onClose}
            />
            <NavItem
              icon="article_shortcut"
              label="Manage Posts"
              to="/manage-blog-post"
              isActive={currentPath === '/manage-blog-post'}
              isCollapsed={effectiveCollapsed}
              onClick={onClose}
          />
          </div>

          {/* Bottom Section */}
          <div className={`mt-auto space-y-2 p-4 ${effectiveCollapsed ? 'items-center flex flex-col' : ''}`}>
            <Link to="/How-it-Works" onClick={onClose} className={`flex items-center gap-3 text-brand-dark rounded-xl hover:bg-brand-light/50 ${effectiveCollapsed ? 'justify-center w-full p-2' : ''}`} title="How it works">
              {effectiveCollapsed && <span className="material-symbols-outlined">help</span>}
              {!effectiveCollapsed && <span>How it works</span>}
            </Link>
            {/* <a href="/pricing" className={`flex items-center gap-3 text-brand-dark rounded-xl hover:bg-brand-light/50 ${effectiveCollapsed ? 'justify-center w-full p-2' : ''}`} title="Pricing">
              {effectiveCollapsed && <span className="material-symbols-outlined">payments</span>}
              {!effectiveCollapsed && <span>Pricing</span>}
            </a> */}
            <Link to="/explore-recipes" onClick={onClose} className={`flex items-center gap-3 text-brand-dark rounded-xl hover:bg-brand-light/50 ${effectiveCollapsed ? 'justify-center w-full p-2' : ''}`} title="Explore recipes">
              {effectiveCollapsed && <span className="material-symbols-outlined">explore</span>}
              {!effectiveCollapsed && <span>Explore recipes</span>}
            </Link>
            <Link to="/blog" onClick={onClose} className={`flex items-center gap-3 text-brand-dark rounded-xl hover:bg-brand-light/50 ${effectiveCollapsed ? 'justify-center w-full p-2' : ''}`} title="Community">
              {effectiveCollapsed && <span className="material-symbols-outlined">group</span>}
              {!effectiveCollapsed && <span>Community</span>}
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
};

export default SideBar;