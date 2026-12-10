import React, { useState } from 'react';
import NavBar from '../../../components/layout/NavBar';
import LandingFeatures from '../components/Features';
import LandingLeftovers from '../components/Leftovers';
import ReadyToCook from '../components/ReadyToCook';
import LandingFooter from '../../../components/layout/Footer';
import FirstSection from '../components/FirstSection';
import LoginModal from '../../auth/pages/LoginModal';
import SignUpModal from '../../auth/pages/SignUpModal';
import Community from '../components/Community';
import { usePageSEO } from '../../../shared/hooks/usePageSEO';

const SITE_ORIGIN = (
  import.meta.env.VITE_SITE_URL ||
  (typeof window !== 'undefined' ? window.location.origin : 'https://mydishwizard.com')
).replace(/\/+$/, '');

const LANDING_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'MyDishWizard',
  url: `${SITE_ORIGIN}/`,
  applicationCategory: 'LifestyleApplication',
  operatingSystem: 'Web',
  description:
    'Recipe generator by ingredients, smart kitchen assistant Dr. Foodie, nutrition scoring per serving, and weekly meal planner.',
};

function LandingPage() {
  usePageSEO({
    title: 'MyDishWizard — Recipe Generator by Ingredients & Meal Plan',
    description:
      'Turn your kitchen ingredients into delicious homemade meals. MyDishWizard creates custom recipes, tracks nutrition per serving, and plans weekly meals.',
    keywords:
      'recipe generator by ingredients, what to cook with what I have, smart kitchen assistant, pantry recipe maker, personalized meal planner online, MyDishWizard',
    canonicalPath: '/',
    jsonLd: LANDING_JSON_LD,
  });

  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showSignUpModal, setShowSignUpModal] = useState(false);

  const openLoginModal = () => {
    setShowSignUpModal(false);
    setShowLoginModal(true);
  };

  const openSignUpModal = () => {
    setShowLoginModal(false);
    setShowSignUpModal(true);
  };

  const closeAllModals = () => {
    setShowLoginModal(false);
    setShowSignUpModal(false);
  };

  React.useEffect(() => {
    const observerCallback = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-visible');
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, {
      threshold: 0.15,
      rootMargin: '0px 0px -80px 0px'
    });

    // Observe all elements with scroll-animate class
    const animatedElements = document.querySelectorAll('.scroll-animate, .scroll-animate-left, .scroll-animate-right, .scroll-animate-scale, .scroll-animate-fade');
    animatedElements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return (
    <div className="h-full w-full">
      <NavBar onLoginClick={openLoginModal} onSignUpClick={openSignUpModal} />
      <main>
        <FirstSection onGetStarted={openLoginModal} />
        <LandingFeatures />
        <LandingLeftovers />
        <ReadyToCook onSignUpClick={openSignUpModal} />
        <Community />
      </main>
      <LandingFooter />

      {/* Modals */}
      <LoginModal
        isOpen={showLoginModal}
        onClose={closeAllModals}
        onSwitchToSignUp={openSignUpModal}
      />
      <SignUpModal
        isOpen={showSignUpModal}
        onClose={closeAllModals}
        onSwitchToLogin={openLoginModal}
      />
    </div>
  );
}

export default LandingPage;
