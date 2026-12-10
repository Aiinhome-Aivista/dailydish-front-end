import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, BookOpen, Utensils, Users, Settings, MessageSquare, ChevronRight, ChevronDown, PlayCircle, HelpCircle, X } from 'lucide-react';
import NavBar from '../components/layout/NavBar';
import Footer from '../components/layout/Footer';
import PageTransitionOverlay from '../animations/pages/PageTransitionOverlay';
import { usePageSEO } from '../shared/hooks/usePageSEO';

const HelpCenter = () => {
    usePageSEO({
        title: 'Help Center & FAQ — Getting Started | MyDishWizard',
        description:
            'Find answers to common questions about MyDishWizard recipe generation, Dr. Foodie assistant, meal planning, and account settings.',
        keywords: 'MyDishWizard help center, recipe generator FAQ, kitchen planner support',
        canonicalPath: '/help-center',
    });

    const navigate = useNavigate();
    const [isTransitioning, setIsTransitioning] = useState(false);
    const [isLeaving, setIsLeaving] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [openArticleIndex, setOpenArticleIndex] = useState<number | null>(0);

    const handleBack = () => {
        setIsLeaving(true);
        setIsTransitioning(true);
        setTimeout(() => {
            navigate('/', { state: { skipSplash: true } });
        }, 2200);
    };

    const categories = [
        {
            icon: <BookOpen className="w-8 h-8" />,
            title: "Getting Started",
            description: "Learn the basics of using MyDishWizard and setting up your kitchen.",
            action: () => navigate('/How-it-Works')
        },
        {
            icon: <Utensils className="w-8 h-8" />,
            title: "Dr. Foodie Assistant",
            description: "How to get the best recipe recommendations from Dr. Foodie.",
            action: () => navigate('/ai-personalization')
        },
        {
            icon: <Users className="w-8 h-8" />,
            title: "Community",
            description: "Share your masterpieces and interact with other foodies.",
            action: () => navigate('/blog')
        },
        {
            icon: <Settings className="w-8 h-8" />,
            title: "Account & Settings",
            description: "Manage your profile, preferences, and dietary restrictions.",
            action: () => {
                setOpenArticleIndex(1);
                document.getElementById('popular-articles')?.scrollIntoView({ behavior: 'smooth' });
            }
        }
    ];

    const popularArticles = [
        {
            title: "How do I add my own ingredients?",
            answer: "Enter your available ingredients directly in the Home page prompt or inside Dr. Foodie chat. You can list main proteins, vegetables, spices, and pantry staples, and MyDishWizard will craft custom recipes around what you already have.",
            ctaLabel: "Open How It Works",
            ctaPath: "/How-it-Works"
        },
        {
            title: "Setting up dietary restrictions",
            answer: "During your Dr. Foodie chat session, mention your cuisine preference, dietary needs (such as vegetarian, low-carb, or dairy-free), or ingredients to avoid. Dr. Foodie tailors every generated dish and nutritional breakdown to match.",
            ctaLabel: "Explore Dr. Foodie",
            ctaPath: "/ai-personalization"
        },
        {
            title: "How to share recipes to the community",
            answer: "Save any generated dish to your Meal Plan, open it, and click Share Masterpiece. You can upload your own dish photo, rate the taste (1–10), write your cooking story, and submit it for the Community feed.",
            ctaLabel: "Visit Community",
            ctaPath: "/blog"
        },
        {
            title: "Unlocking Dr. Foodie features",
            answer: "Create a free MyDishWizard account to unlock full Dr. Foodie conversations, My Dish session history, Saved Recipes, Weekly & Monthly Meal Planning, and per-serving nutritional scoring.",
            ctaLabel: "Explore Recipes",
            ctaPath: "/explore-recipes"
        },
        {
            title: "Managing my saved recipe collection",
            answer: "Click the Save button on any dish card or recipe details page to store it in Saved Recipes. From there, you can view full instructions, scale servings up or down, add dishes to your Meal Plan, or remove recipes anytime.",
            ctaLabel: "Check Nutrition Scoring",
            ctaPath: "/nutritional-scoring"
        }
    ];

    const filteredArticles = popularArticles.filter(
        (article) =>
            article.title.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
            article.answer.toLowerCase().includes(searchQuery.trim().toLowerCase())
    );

    return (
        <div className="min-h-screen bg-brand-beige relative overflow-x-clip font-['Montserrat_Alternates']">
            <PageTransitionOverlay isTransitioning={isTransitioning} />
            <NavBar showBackButton={true} onBackClick={handleBack} />

            <motion.div
                initial={false}
                animate={isLeaving ? { y: -60, opacity: 0 } : { y: 0, opacity: 1 }}
                transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
                className="flex flex-col"
            >
                {/* Hero Section */}
                <section className="relative py-10 md:py-12 px-6 md:px-12 bg-brand-light/50">
                    <div className="max-w-4xl mx-auto text-center relative z-20">
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-brand-dark mb-6">
                            How can we <span className="italic text-brand-accent">help?</span>
                        </h1>

                        <div className="relative max-w-2xl mx-auto">
                            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-brand-dark/40 w-5 h-5" />
                            <input
                                type="text"
                                placeholder="Search for recipes, features, or help..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-13 pr-12 py-4 bg-white rounded-2xl shadow-xl border border-brand-primary/10 text-brand-dark focus:outline-none focus:ring-2 focus:ring-brand-accent/30 transition-all text-base md:text-lg"
                            />
                            {searchQuery && (
                                <button
                                    type="button"
                                    onClick={() => setSearchQuery('')}
                                    aria-label="Clear search"
                                    className="absolute right-4 top-1/2 -translate-y-1/2 p-1 rounded-full text-brand-dark/40 hover:text-brand-dark hover:bg-brand-light transition-colors cursor-pointer"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            )}

                            {/* Instant Search Results */}
                            {searchQuery.trim().length > 0 && (
                                <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl shadow-2xl border border-brand-primary/15 text-left overflow-hidden z-30 max-h-80 overflow-y-auto">
                                    {filteredArticles.length === 0 &&
                                    categories.filter(
                                        (c) =>
                                            c.title.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
                                            c.description.toLowerCase().includes(searchQuery.trim().toLowerCase())
                                    ).length === 0 ? (
                                        <div className="p-5 text-sm text-brand-dark/70 text-center">
                                            No matching help topics found for &ldquo;{searchQuery}&rdquo;.
                                        </div>
                                    ) : (
                                        <div className="divide-y divide-brand-primary/10">
                                            {categories
                                                .filter(
                                                    (c) =>
                                                        c.title.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
                                                        c.description.toLowerCase().includes(searchQuery.trim().toLowerCase())
                                                )
                                                .map((cat) => (
                                                    <button
                                                        key={cat.title}
                                                        type="button"
                                                        onClick={() => {
                                                            setSearchQuery('');
                                                            cat.action();
                                                        }}
                                                        className="w-full px-5 py-3.5 hover:bg-brand-light/50 flex items-center justify-between gap-3 transition-colors cursor-pointer text-left"
                                                    >
                                                        <div>
                                                            <p className="text-sm font-bold text-brand-dark">{cat.title}</p>
                                                            <p className="text-xs text-brand-dark/60">{cat.description}</p>
                                                        </div>
                                                        <ChevronRight className="w-4 h-4 text-brand-accent shrink-0" />
                                                    </button>
                                                ))}
                                            {filteredArticles.map((article, idx) => (
                                                <button
                                                    key={article.title}
                                                    type="button"
                                                    onClick={() => {
                                                        setOpenArticleIndex(idx);
                                                        document.getElementById('popular-articles')?.scrollIntoView({ behavior: 'smooth' });
                                                    }}
                                                    className="w-full px-5 py-3.5 hover:bg-brand-light/50 flex items-center justify-between gap-3 transition-colors cursor-pointer text-left"
                                                >
                                                    <div>
                                                        <p className="text-sm font-semibold text-brand-dark">{article.title}</p>
                                                        <p className="text-xs text-brand-dark/60 line-clamp-1">{article.answer}</p>
                                                    </div>
                                                    <ChevronRight className="w-4 h-4 text-brand-accent shrink-0" />
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </section>

                {/* Categories Grid */}
                <section className="py-8 md:py-10 px-6 md:px-12">
                    <div className="max-w-6xl mx-auto">
                        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {categories.map((cat, index) => (
                                <motion.div
                                    key={index}
                                    whileHover={{ y: -8 }}
                                    onClick={cat.action}
                                    className="bg-white/60 backdrop-blur-sm p-8 rounded-3xl border border-brand-primary/10 shadow-sm hover:shadow-md transition-all cursor-pointer group text-center"
                                >
                                    <div className="w-16 h-16 rounded-2xl bg-brand-primary/10 flex items-center justify-center mx-auto mb-6 text-brand-accent group-hover:bg-brand-accent group-hover:text-white transition-all duration-300">
                                        {cat.icon}
                                    </div>
                                    <h3 className="text-lg font-bold text-brand-dark mb-3">{cat.title}</h3>
                                    <p className="text-brand-dark/60 text-sm leading-relaxed">{cat.description}</p>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Popular Articles & Quick Help */}
                <section className="py-10 md:py-12 px-6 md:px-12 bg-brand-primary/5">
                    <div className="max-w-6xl mx-auto grid lg:grid-cols-3 gap-12">
                        {/* Popular Articles */}
                        <div id="popular-articles" className="lg:col-span-2">
                            <h2 className="text-2xl font-bold text-brand-dark mb-8 flex items-center gap-3">
                                <PlayCircle className="text-brand-accent" />
                                Popular Articles
                            </h2>
                            <div className="space-y-4">
                                {filteredArticles.length === 0 ? (
                                    <div className="bg-white/50 p-6 rounded-2xl border border-brand-primary/10 text-center text-brand-dark/70 text-sm">
                                        No matching articles found for &ldquo;{searchQuery}&rdquo;. Try another keyword or contact support.
                                    </div>
                                ) : (
                                    filteredArticles.map((article, index) => {
                                        const isExpanded = openArticleIndex === index;
                                        return (
                                            <motion.div
                                                key={article.title}
                                                whileHover={{ x: isExpanded ? 0 : 6 }}
                                                className="bg-white/60 rounded-2xl border border-brand-primary/10 overflow-hidden transition-colors"
                                            >
                                                <button
                                                    type="button"
                                                    onClick={() => setOpenArticleIndex(isExpanded ? null : index)}
                                                    aria-expanded={isExpanded}
                                                    className="w-full p-5 flex items-center justify-between text-left cursor-pointer group"
                                                >
                                                    <span className={`font-medium transition-colors ${isExpanded ? 'text-brand-accent font-semibold' : 'text-brand-dark group-hover:text-brand-accent'}`}>
                                                        {article.title}
                                                    </span>
                                                    {isExpanded ? (
                                                        <ChevronDown className="w-5 h-5 text-brand-accent shrink-0" />
                                                    ) : (
                                                        <ChevronRight className="w-5 h-5 text-brand-dark/40 group-hover:text-brand-accent shrink-0" />
                                                    )}
                                                </button>
                                                {isExpanded && (
                                                    <div className="px-5 pb-5 pt-1 text-sm text-brand-dark/80 leading-relaxed border-t border-brand-primary/10">
                                                        <p className="mb-3">{article.answer}</p>
                                                        <button
                                                            type="button"
                                                            onClick={() => navigate(article.ctaPath)}
                                                            className="inline-flex items-center gap-1 text-xs font-bold text-brand-accent hover:underline cursor-pointer"
                                                        >
                                                            {article.ctaLabel}
                                                            <ChevronRight className="w-3.5 h-3.5" />
                                                        </button>
                                                    </div>
                                                )}
                                            </motion.div>
                                        );
                                    })
                                )}
                            </div>
                        </div>

                        {/* Quick Help Box */}
                        <div className="bg-brand-dark rounded-[2rem] p-8 text-white shadow-xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-24 h-24 bg-brand-accent/20 rounded-full blur-3xl"></div>
                            <div className="relative z-10">
                                <HelpCircle className="w-12 h-12 text-brand-accent mb-6" />
                                <h3 className="text-xl font-bold mb-4 italic">Still need support?</h3>
                                <p className="text-white/70 mb-8 text-sm leading-relaxed">
                                    Can't find what you're looking for? Our dedicated team of foodies is ready to assist you.
                                </p>
                                <button
                                    onClick={() => navigate('/contact-us')}
                                    className="w-full py-4 rounded-xl bg-white text-brand-dark font-bold hover:bg-brand-accent hover:text-white transition-all duration-300 flex items-center justify-center gap-2"
                                >
                                    <MessageSquare className="w-4 h-4" />
                                    Contact Us
                                </button>
                            </div>
                        </div>
                    </div>
                </section>

                <Footer />
            </motion.div>
        </div>
    );
};

export default HelpCenter;
