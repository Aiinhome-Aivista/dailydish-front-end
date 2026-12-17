import { renderToPipeableStream } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { Writable } from 'node:stream';
import type { ComponentType } from 'react';
import { AuthProvider } from './features/auth/context/AuthContext';
import { ToastProvider } from './shared/context/ToastContext';
import { ChatProvider } from './features/chat/context/ChatContext';

// Public routes that get pre-rendered. Loaded lazily so one failing page cannot break the rest.
const PAGES: Record<string, () => Promise<{ default: ComponentType }>> = {
  '/': () => import('./features/landingpage/pages/LandingPage'),
  '/explore-recipes': () => import('./features/landingpage/components/ExploreRecipes'),
  '/How-it-Works': () => import('./features/landingpage/components/HowItWorks'),
  '/nutritional-scoring': () => import('./features/landingpage/pages/NutritionalScoring'),
  '/ai-personalization': () => import('./features/landingpage/pages/DoctorFoodiePersonalization'),
  '/speed-efficiency': () => import('./features/landingpage/pages/SpeedEfficiency'),
  '/blog': () => import('./features/community/pages/Community'),
  '/help-center': () => import('./support/HelpCenter'),
  '/faq': () => import('./support/HelpCenter'),
  '/about-us': () => import('./support/AboutUs'),
  '/contact-us': () => import('./support/ContactUs'),
  '/privacy-policy': () => import('./legal/PrivacyPolicy'),
  '/terms-of-service': () => import('./legal/TermsOfService'),
  '/disclaimer': () => import('./legal/Disclaimer'),
};

export async function render(url: string): Promise<string> {
  const loader = PAGES[url];
  if (!loader) throw new Error(`No SSR page registered for ${url}`);
  const Page = (await loader()).default;
  return new Promise((resolve, reject) => {
    let out = '';
    const sink = new Writable({ write(c, _e, cb) { out += c.toString(); cb(); } });
    sink.on('finish', () => resolve(out));
    const { pipe } = renderToPipeableStream(
      <ToastProvider><AuthProvider><ChatProvider>
        <StaticRouter location={url}><Page /></StaticRouter>
      </ChatProvider></AuthProvider></ToastProvider>,
      { onAllReady() { pipe(sink); }, onShellError: reject, onError: (e) => console.error('ssr err', url, (e as Error).stack?.split('\n').slice(0,4).join(' | ')) }
    );
  });
}
