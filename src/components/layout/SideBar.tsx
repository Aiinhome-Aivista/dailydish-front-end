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
  isCollapsed
}: {
  icon: string,
  label: string,
  to: string,
  isActive?: boolean,
  isCollapsed: boolean
}) => (
  <Link
    to={to}
    className={`relative group flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 font-bold text-sm ${isActive
      ? 'bg-[#FFF0E536] text-brand-accent border border-brand-light'
      : 'text-brand-primary hover:bg-brand-light/50 hover:text-brand-dark '
      } ${isCollapsed ? 'justify-center px-2' : ''}`}
  >
    <span className="material-symbols-outlined text-[24px]">{icon}</span>
    {!isCollapsed && <span className="whitespace-nowrap overflow-hidden transition-all duration-300">{label}</span>}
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
          transition-all duration-300 ease-in-out flex flex-col
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          ${isCollapsed ? 'w-20' : 'w-60'}
          md:translate-x-0 md:static md:block
        `}
      >
        {/* Logo and Title */}
        <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'} px-4 h-20 bg-[#FFF0E5] shrink-0 transition-all`}>
          <div className="flex items-center gap-3">
            <img src={Logo} alt="MyDishWizard Logo" className="w-10 h-10 object-contain" />
            {!isCollapsed && (
              <h1 className="text-lg font-bold whitespace-nowrap overflow-hidden">
                <BrandName />
              </h1>
            )}
          </div>

          {/* Desktop Toggle Button */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className={`hidden md:block p-1  transition-colors text-brand-dark ${isCollapsed ? 'absolute -right-2  text-brand-dark top-8  cursor-pointer' : ''}`}
            title={isCollapsed ? "Expand" : "Collapse"}
          >
            <span className="material-symbols-outlined text-sm block cursor-pointer text-brand-accent">
              {isCollapsed ? 'chevron_right' : 'chevron_left'}
            </span>
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 flex flex-col px-4 py-2">
          {/* Top Section - scrollable nav */}
          <div className={`flex-1 space-y-1 ${isCollapsed ? 'overflow-visible' : 'overflow-y-auto'}`}>
            <NavItem
              icon="soup_kitchen"
              label="Dr. Foodie"
              to="/recipe-configuration-chat"
              isActive={isChatActive}
              isCollapsed={isCollapsed}
            />
            <NavItem
              icon="award_meal"
              label="My Dish"
              to="/ai-menu"
              isActive={isMyDishActive}
              isCollapsed={isCollapsed}
            />
            <NavItem
              icon="dine_heart"
              label="Saved Recipes"
              to="/saved-recipes"
              isActive={currentPath === '/saved-recipes'}
              isCollapsed={isCollapsed}
            />
            <NavItem
              icon="kitchen"
              label="Meal Plan"
              to="/meal-plan"
              isActive={currentPath === '/meal-plan' || currentPath === '/share-masterpiece'}
              isCollapsed={isCollapsed}
            />
            <NavItem
              icon="article_shortcut"
              label="Manage Posts"
              to="/manage-blog-post"
              isActive={currentPath === '/manage-blog-post'}
              isCollapsed={isCollapsed}   
          />
          </div>

          {/* Bottom Section */}
          <div className={`mt-65 space-y-2 p-4 ${isCollapsed ? 'items-center flex flex-col' : ''}`}>
            <Link to="/How-it-Works" className={`flex items-center gap-3 text-brand-dark rounded-xl hover:bg-brand-light/50 ${isCollapsed ? 'justify-center w-full p-2' : ''}`} title="How it works">
              {isCollapsed && <span className="material-symbols-outlined">help</span>}
              {!isCollapsed && <span>How it works</span>}
            </Link>
            {/* <a href="/pricing" className={`flex items-center gap-3 text-brand-dark rounded-xl hover:bg-brand-light/50 ${isCollapsed ? 'justify-center w-full p-2' : ''}`} title="Pricing">
              {isCollapsed && <span className="material-symbols-outlined">payments</span>}
              {!isCollapsed && <span>Pricing</span>}
            </a> */}
            <Link to="/explore-recipes" className={`flex items-center gap-3 text-brand-dark rounded-xl hover:bg-brand-light/50 ${isCollapsed ? 'justify-center w-full p-2' : ''}`} title="Explore recipes">
              {isCollapsed && <span className="material-symbols-outlined">explore</span>}
              {!isCollapsed && <span>Explore recipes</span>}
            </Link>
            <Link to="/blog" className={`flex items-center gap-3 text-brand-dark rounded-xl hover:bg-brand-light/50 ${isCollapsed ? 'justify-center w-full p-2' : ''}`} title="Community">
              {isCollapsed && <span className="material-symbols-outlined">group</span>}
              {!isCollapsed && <span>Community</span>}
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
};

export default SideBar;