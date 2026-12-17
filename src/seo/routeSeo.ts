// Single source of truth for per-route SEO (title, description, keywords, H1).
// Used by BOTH the React pages (usePageSEO) and the build script (scripts/generate-route-html.mjs),
// so the pre-rendered HTML and the running app can never disagree.
export interface RouteSeo {
  path: string;
  canonicalPath?: string;
  title: string;
  description: string;
  keywords: string;
  h1: string;
}

export const ROUTE_SEO_LIST: RouteSeo[] = [
  {
    path: '/explore-recipes',
    title: 'Explore Recipes — Easy Homemade Dishes | MyDishWizard',
    description:
      'Discover easy homemade recipes across Indian-Sub, Oriental, European, and Mediterranean cuisines crafted from everyday kitchen ingredients.',
    keywords:
      'easy homemade recipes, quick dinner ideas by ingredients, healthy Indian and European recipes, 30 minute meals, MyDishWizard explore recipes',
    h1: 'Explore Recipes on MyDishWizard',
  },
  {
    path: '/How-it-Works',
    title: 'How It Works — Step-by-Step Recipe Maker | MyDishWizard',
    description:
      'Learn how MyDishWizard turns your available pantry ingredients, spices, and cooking time into custom step-by-step recipes and weekly meal plans.',
    keywords:
      'how ingredient recipe generator works, step by step meal planning tool, smart pantry cooking guide, cook with leftover ingredients',
    h1: 'How MyDishWizard Works',
  },
  {
    path: '/nutritional-scoring',
    title: 'Nutritional Scoring & Family Suitability | MyDishWizard',
    description:
      'Get instant calories, protein, carbs, fat, fiber per serving and age-group meal suitability insights for every dish you cook.',
    keywords:
      'recipe nutrition calculator, calories protein carbs fiber per serving, family meal suitability checker, healthy dish nutrition breakdown',
    h1: 'Nutritional Scoring & Meal Suitability',
  },
  {
    path: '/ai-personalization',
    title: 'Dr. Foodie — Personalized Cuisine Recipes | MyDishWizard',
    description:
      'Chat with Dr. Foodie to match your exact ingredients, spice rack, servings, and cuisine preferences into tailor-made dishes.',
    keywords:
      'personalized recipe assistant, custom spice and cuisine recipe maker, smart cooking assistant Dr. Foodie, kitchen integrations',
    h1: 'Dr. Foodie Personalized Recipe Assistant',
  },
  {
    path: '/speed-efficiency',
    title: 'Speed & Efficiency — Fast Fridge Recipes | MyDishWizard',
    description:
      'Find quick weekday dinner ideas and instant recipes from ingredients already in your fridge—saving time and reducing food waste.',
    keywords:
      'instant recipe finder, fast meal planning app, quick cooking ideas from fridge, quick weekday dinner planner',
    h1: 'Fast Recipe Ideas from Your Fridge',
  },
  {
    path: '/blog',
    title: 'Community Kitchen Stories & Recipes | MyDishWizard',
    description:
      'Explore real homemade dishes, taste ratings, and cooking stories shared by home cooks in the MyDishWizard community.',
    keywords:
      'home cook recipe community, share homemade dish stories, cooking reviews and kitchen stories, real user dish photos',
    h1: 'MyDishWizard Community Kitchen Stories',
  },
  {
    path: '/help-center',
    title: 'Help Center & FAQ — Getting Started | MyDishWizard',
    description:
      'Find answers to common questions about MyDishWizard recipe generation, Dr. Foodie assistant, meal planning, and account settings.',
    keywords: 'MyDishWizard help center, recipe generator FAQ, kitchen planner support',
    h1: 'MyDishWizard Help Center',
  },
  {
    path: '/contact-us',
    title: 'Contact Us — Support & Feedback | MyDishWizard',
    description:
      'Reach out to the MyDishWizard team for recipe feedback, technical support, partnerships, or feature requests.',
    keywords: 'MyDishWizard contact, recipe app support, culinary feedback',
    h1: 'Contact MyDishWizard',
  },
  {
    path: '/privacy-policy',
    title: 'Privacy Policy — Data & Security | MyDishWizard',
    description:
      'Read how MyDishWizard collects, uses, and protects your personal information, saved recipes, and meal planning data.',
    keywords: 'MyDishWizard privacy policy, recipe app data security',
    h1: 'MyDishWizard Privacy Policy',
  },
  {
    path: '/disclaimer',
    title: 'Disclaimer — Nutrition & Recipe Guidance | MyDishWizard',
    description:
      'Read the MyDishWizard disclaimer regarding recipe suggestions, nutritional estimates, allergen awareness, and general culinary information.',
    keywords: 'MyDishWizard disclaimer, recipe nutrition disclaimer, food allergy notice',
    h1: 'MyDishWizard Disclaimer',
  },
  {
    path: '/terms-of-service',
    title: 'Terms of Service — Usage & Guidelines | MyDishWizard',
    description:
      'Review the MyDishWizard Terms of Service covering account usage, recipe generation, community sharing guidelines, and service terms.',
    keywords: 'MyDishWizard terms of service, terms and conditions, recipe platform rules',
    h1: 'MyDishWizard Terms of Service',
  },
  {
    path: '/about-us',
    title: 'About Us — Our Kitchen Mission | MyDishWizard',
    description:
      'Learn about MyDishWizard, our mission to reduce food waste, and how Dr. Foodie helps home cooks turn everyday ingredients into nutritious meals.',
    keywords: 'about MyDishWizard, smart kitchen mission, reduce food waste cooking app',
    h1: 'About MyDishWizard',
  },
  {
    path: '/faq',
    canonicalPath: '/help-center', // duplicate of Help Center: canonicalise to one URL
    title: 'FAQ & Help Center — Common Questions | MyDishWizard',
    description:
      'Find answers to frequently asked questions about MyDishWizard recipe generation, Dr. Foodie assistant, meal planning, and account settings.',
    keywords: 'MyDishWizard FAQ, recipe generator questions, kitchen planner help',
    h1: 'MyDishWizard FAQ & Help Center',
  },
];

export const ROUTE_SEO: Record<string, RouteSeo> = Object.fromEntries(
  ROUTE_SEO_LIST.map((r) => [r.path, r]),
);
