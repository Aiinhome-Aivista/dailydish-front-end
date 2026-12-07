import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import cookerIcon from '../../assets/cooker.svg';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import LogoLoop from '../../animations/pages/LogoLoop';
import PageTransitionOverlay from '../../animations/pages/PageTransitionOverlay';

interface NavBarProps {
    onLoginClick?: () => void;
    onSignUpClick?: () => void;

}


const NavBar = ({ onLoginClick, onSignUpClick }: NavBarProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const [isTransitioning, setIsTransitioning] = useState(false);
    const [transitionDirection, setTransitionDirection] = useState<'top' | 'bottom'>('bottom');
    const navigate = useNavigate();
    const location = useLocation();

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
        }, 2500);
    };

    const handleNavigation = (path: string, direction: 'top' | 'bottom' = 'bottom') => {
        setTransitionDirection(direction);
        setIsTransitioning(true);
        setTimeout(() => {
            navigate(path);
            setIsTransitioning(false);
        }, 2500);
    };

    return (
        <>
            <PageTransitionOverlay isTransitioning={isTransitioning} direction={transitionDirection} />
            <nav className="w-full py-3 px-5 md:px-12 flex justify-between items-center bg-[#FFFBF5]/85 backdrop-blur-md border-b border-[#E85D04]/10 z-50 sticky top-0 shadow-sm">
                {/* Logo */}
                <div className="flex items-center gap-2 cursor-pointer" onClick={handleLogoClick}>
                    <LogoLoop
                        items={[cookerIcon]}
                        speed={0}
                        logoHeight={32}
                        width="auto"
                        renderItem={(item) => (
                            <motion.img
                                src={item as string}
                                alt="DailyDish Logo"
                                className="w-8 h-8"
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                transition={{ type: "spring", stiffness: 400, damping: 10 }}
                            />

                        )}
                    />
                    <span className="text-brand-dark font-bold text-xl">DailyDish</span>
                </div>

                {/* Desktop Menu */}
                <div className="hidden md:flex gap-4 font-bold text-sm items-center">
                    <motion.button
                        onClick={() => handleNavigation("/How-it-Works", 'top')}
                        className={`px-3 py-1.5 rounded-lg text-[#E85D04] hover:bg-[#FFF0E5] transition-colors cursor-pointer ${location.pathname === '/How-it-Works' ? 'bg-[#FFF0E5] font-bold' : ''}`}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        transition={{ type: "spring", stiffness: 400, damping: 10 }}
                    >
                        How it Works
                    </motion.button>
                    <motion.button
                        onClick={() => handleNavigation("/explore-recipes", 'top')}
                        className={`px-3 py-1.5 rounded-lg text-[#F48C06] hover:bg-[#FFF4E0] transition-colors cursor-pointer ${location.pathname === '/explore-recipes' ? 'bg-[#FFF4E0] font-bold' : ''}`}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        transition={{ type: "spring", stiffness: 400, damping: 10 }}
                    >
                        Explore Recipes
                    </motion.button>
                    <motion.button
                        onClick={() => handleNavigation("/blog", 'top')}
                        className={`px-3 py-1.5 rounded-lg text-[#B23A48] hover:bg-[#FDF0F1] transition-colors cursor-pointer ${location.pathname === '/blog' ? 'bg-[#FDF0F1] font-bold' : ''}`}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        transition={{ type: "spring", stiffness: 400, damping: 10 }}
                    >
                        Community
                    </motion.button>
                </div>

                {/* Actions */}
                <div className="hidden md:flex items-center gap-4">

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

                </div>

                {/* Mobile Menu Button */}
                <button
                    className="md:hidden text-brand-dark"
                    onClick={() => setIsOpen(!isOpen)}
                >
                    {isOpen ? <X /> : <Menu />}
                </button>

                {/* Mobile Menu Overlay */}
                {isOpen && (
                    <div className="absolute top-16 left-0 w-full bg-brand-light shadow-lg flex flex-col items-center py-6 gap-6 md:hidden">
                        <button className={`text-[#E85D04] font-semibold cursor-pointer ${location.pathname === '/How-it-Works' ? 'font-bold underline' : ''}`} onClick={() => { setIsOpen(false); handleNavigation("/How-it-Works", 'top'); }}>How it Works</button>
                        <a href="#" className="text-brand-dark font-medium cursor-pointer" onClick={() => setIsOpen(false)}>Pricing</a>
                        <button className={`text-[#F48C06] font-semibold cursor-pointer ${location.pathname === '/explore-recipes' ? 'font-bold underline' : ''}`} onClick={() => { setIsOpen(false); handleNavigation("/explore-recipes", 'top'); }}>Explore Recipes</button>
                        <button className={`text-[#B23A48] font-semibold cursor-pointer ${location.pathname === '/blog' || location.pathname.startsWith('/community') ? 'font-bold underline' : ''}`} onClick={() => { setIsOpen(false); handleNavigation("/blog", 'top'); }}>Community</button>
                        <hr className="w-1/2 border-brand-dark opacity-20" />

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

                    </div>
                )}
            </nav>
        </>
    );
};

export default NavBar;
