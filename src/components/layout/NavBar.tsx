import { useState } from 'react';
import { Menu, X, ArrowLeft } from 'lucide-react';
import cookerIcon from '../../assets/cooker.svg';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import LogoLoop from '../../animations/pages/LogoLoop';
import PageTransitionOverlay from '../../animations/pages/PageTransitionOverlay';
import { useAuth } from '../../features/auth/hooks/useAuth';
import LogOutModal from '../modal/pages/LogOutModal';
import BrandName from '../common/BrandName';
import { plainClick } from '../../shared/utils/crawlableLink';

interface NavBarProps {
    onLoginClick?: () => void;
    onSignUpClick?: () => void;
    showBackButton?: boolean;
    onBackClick?: () => void;
}


const NavBar = ({ onLoginClick, onSignUpClick, showBackButton, onBackClick }: NavBarProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const [isTransitioning, setIsTransitioning] = useState(false);
    const [transitionDirection, setTransitionDirection] = useState<'top' | 'bottom'>('bottom');
    const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const { isLoggedIn, user, logout } = useAuth();

    const handleConfirmLogout = () => {
        setIsLogoutModalOpen(false);
        logout();
        navigate('/');
    };

    const handleLoginClick = () => {
        if (onLoginClick) {
            onLoginClick();
        } else {
            navigate("/login");
        }
    };

    const handleSignUpClick = () => {
        if (onSignUpClick) {
            onSignUpClick();
        } else {
            navigate("/signup");
        }
    };

    const handleLogoClick = () => {
        setIsTransitioning(true);
        setTimeout(() => {
            navigate("/", { state: { skipSplash: true } });
            setIsTransitioning(false);
        }, 450);
    };

    const handleNavigation = (path: string, direction: 'top' | 'bottom' = 'bottom') => {
        setTransitionDirection(direction);
        setIsTransitioning(true);
        setTimeout(() => {
            navigate(path);
            setIsTransitioning(false);
        }, 450);
    };

    return (
        <>
            <PageTransitionOverlay isTransitioning={isTransitioning} direction={transitionDirection} />
            <nav className="w-full py-3 px-5 md:px-12 flex justify-between items-center bg-[#FFFBF5]/85 backdrop-blur-md border-b border-[#E85D04]/10 z-50 sticky top-0 shadow-sm">
                {/* Logo & Optional Back Button */}
                <div className="flex items-center gap-2">
                    {showBackButton && (
                        <button
                            type="button"
                            onClick={onBackClick || handleLogoClick}
                            aria-label="Go back"
                            className="p-1.5 -ml-1.5 rounded-full text-brand-dark hover:bg-[#FFF0E5] hover:text-[#E85D04] transition-colors cursor-pointer"
                        >
                            <ArrowLeft size={18} />
                        </button>
                    )}
                    <a href="/" className="flex items-center gap-2 cursor-pointer" onClick={plainClick(handleLogoClick)} aria-label="MyDishWizard home">
                    <LogoLoop
                        items={[cookerIcon]}
                        speed={0}
                        logoHeight={32}
                        width="auto"
                        renderItem={(item) => (
                            <motion.img
                                src={item as string}
                                alt="MyDishWizard Logo"
                                className="w-8 h-8"
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                transition={{ type: "spring", stiffness: 400, damping: 10 }}
                            />

                        )}
                    />
                    <BrandName className="text-xl" />
                    </a>
                </div>

                {/* Desktop Menu */}
                <div className="hidden md:flex gap-4 font-bold text-sm items-center">
                    <motion.a
                        href="/How-it-Works"
                        onClick={plainClick(() => handleNavigation("/How-it-Works", 'top'))}
                        className={`px-4 py-1.5 rounded-full transition-colors cursor-pointer ${
                            location.pathname === '/How-it-Works'
                                ? 'bg-[#FF5400] text-white shadow-sm'
                                : 'text-[#FF5400] hover:bg-[#FFE8DC]'
                        }`}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        transition={{ type: "spring", stiffness: 400, damping: 10 }}
                    >
                        How it Works
                    </motion.a>
                    <motion.a
                        href="/explore-recipes"
                        onClick={plainClick(() => handleNavigation("/explore-recipes", 'top'))}
                        className={`px-4 py-1.5 rounded-full transition-colors cursor-pointer ${
                            location.pathname === '/explore-recipes'
                                ? 'bg-[#FDE047] text-[#422006] shadow-sm'
                                : 'text-[#FACC15] hover:bg-[#FEF9C3]'
                        }`}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        transition={{ type: "spring", stiffness: 400, damping: 10 }}
                    >
                        Explore Recipes
                    </motion.a>
                    <motion.a
                        href="/blog"
                        onClick={plainClick(() => handleNavigation("/blog", 'top'))}
                        className={`px-4 py-1.5 rounded-full transition-colors cursor-pointer ${
                            location.pathname === '/blog' || location.pathname.startsWith('/blog/')
                                ? 'bg-[#E11D48] text-white shadow-sm'
                                : 'text-[#E11D48] hover:bg-[#FFE4E6]'
                        }`}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        transition={{ type: "spring", stiffness: 400, damping: 10 }}
                    >
                        Community
                    </motion.a>
                </div>

                {/* Actions */}
                <div className="hidden md:flex items-center gap-3">
                    {isLoggedIn ? (
                        <>
                            <button
                                onClick={() => navigate('/recipe-configuration-chat')}
                                title="Go to Dr. Foodie Kitchen"
                                className="flex items-center gap-2.5 px-3.5 py-1.5 bg-[#FFF0E5] hover:bg-[#FFE3CE] border border-[#F3DFCE] rounded-full text-[#231915] font-semibold text-sm transition-all cursor-pointer shadow-sm"
                            >
                                <span className="w-7 h-7 rounded-full bg-gradient-to-r from-[#E85D04] to-[#F48C06] text-white flex items-center justify-center">
                                    <span className="material-symbols-outlined text-[18px]">face</span>
                                </span>
                                <span>{user?.username || 'User'}</span>
                            </button>
                            <button
                                onClick={() => setIsLogoutModalOpen(true)}
                                title="Logout"
                                className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#231915]/5 hover:bg-[#E85D04] text-[#231915] hover:text-white font-semibold text-sm transition-all cursor-pointer"
                            >
                                <span className="material-symbols-outlined text-[18px]">logout</span>
                                <span>Logout</span>
                            </button>
                        </>
                    ) : (
                        <>
                            <motion.button
                                className="px-5 py-2 text-brand-dark font-semibold hover:opacity-80 transition-opacity cursor-pointer"
                                onClick={handleLoginClick}
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.95 }}
                                transition={{ type: "spring", stiffness: 400, damping: 10 }}
                            >
                                Log In
                            </motion.button>
                            <motion.button
                                className="px-5 py-2 bg-gradient-to-r from-[#E85D04] to-[#F48C06] text-white font-semibold rounded-lg shadow-sm hover:shadow-md transition-all cursor-pointer"
                                onClick={handleSignUpClick}
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.95 }}
                                transition={{ type: "spring", stiffness: 400, damping: 10 }}
                            >
                                Sign Up Free
                            </motion.button>
                        </>
                    )}
                </div>

                {/* Mobile Menu Button */}
                <button
                    className="md:hidden text-brand-dark p-1 cursor-pointer"
                    onClick={() => setIsOpen(!isOpen)}
                    aria-label="Toggle menu"
                >
                    {isOpen ? <X /> : <Menu />}
                </button>

                {/* Mobile Menu Overlay */}
                {isOpen && (
                    <div className="absolute top-full left-0 w-full bg-brand-light shadow-lg border-t border-[#E85D04]/10 flex flex-col items-center py-6 gap-5 md:hidden z-50">
                        <a href="/How-it-Works" className={`text-[#FF5400] font-semibold cursor-pointer ${location.pathname === '/How-it-Works' ? 'font-bold underline' : ''}`} onClick={plainClick(() => { setIsOpen(false); handleNavigation("/How-it-Works", 'top'); })}>How it Works</a>
                        <a href="#" className="text-brand-dark font-medium cursor-pointer" onClick={() => setIsOpen(false)}>Pricing</a>
                        <a href="/explore-recipes" className={`text-[#FACC15] font-semibold cursor-pointer ${location.pathname === '/explore-recipes' ? 'font-bold underline' : ''}`} onClick={plainClick(() => { setIsOpen(false); handleNavigation("/explore-recipes", 'top'); })}>Explore Recipes</a>
                        <a href="/blog" className={`text-[#E11D48] font-semibold cursor-pointer ${location.pathname === '/blog' || location.pathname.startsWith('/community') ? 'font-bold underline' : ''}`} onClick={plainClick(() => { setIsOpen(false); handleNavigation("/blog", 'top'); })}>Community</a>
                        <hr className="w-1/2 border-brand-dark opacity-20" />

                        {isLoggedIn ? (
                            <>
                                <button
                                    onClick={() => { setIsOpen(false); navigate('/recipe-configuration-chat'); }}
                                    className="flex items-center gap-2 px-4 py-2 bg-[#FFF0E5] border border-[#F3DFCE] rounded-full text-[#231915] font-semibold cursor-pointer"
                                >
                                    <span className="material-symbols-outlined text-[20px] text-[#E85D04]">face</span>
                                    <span>{user?.username || 'User'}</span>
                                </button>
                                <button
                                    onClick={() => { setIsOpen(false); setIsLogoutModalOpen(true); }}
                                    className="px-5 py-2 bg-[#231915] text-white font-semibold rounded-lg cursor-pointer"
                                >
                                    Logout
                                </button>
                            </>
                        ) : (
                            <>
                                <motion.button
                                    className="text-brand-dark font-semibold cursor-pointer"
                                    onClick={() => { setIsOpen(false); handleLoginClick(); }}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    Log In
                                </motion.button>
                                <motion.button
                                    className="px-5 py-2 bg-gradient-to-r from-[#E85D04] to-[#F48C06] text-white font-semibold rounded-lg shadow-sm cursor-pointer"
                                    onClick={() => { setIsOpen(false); handleSignUpClick(); }}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    Sign Up Free
                                </motion.button>
                            </>
                        )}

                    </div>
                )}
            </nav>

            <LogOutModal
                isOpen={isLogoutModalOpen}
                onClose={() => setIsLogoutModalOpen(false)}
                onConfirm={handleConfirmLogout}
            />
        </>
    );
};

export default NavBar;
