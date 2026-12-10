import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChefHat, Sparkles, HeartPulse, Calendar, Users, Leaf } from 'lucide-react';
import NavBar from '../components/layout/NavBar';
import Footer from '../components/layout/Footer';
import PageTransitionOverlay from '../animations/pages/PageTransitionOverlay';
import { usePageSEO } from '../shared/hooks/usePageSEO';

const AboutUs = () => {
    usePageSEO({
        title: 'About Us — Our Kitchen Mission | MyDishWizard',
        description:
            'Learn about MyDishWizard, our mission to reduce food waste, and how Dr. Foodie helps home cooks turn everyday ingredients into nutritious meals.',
        keywords: 'about MyDishWizard, smart kitchen mission, reduce food waste cooking app',
        canonicalPath: '/about-us',
    });

    const navigate = useNavigate();
    const [isTransitioning, setIsTransitioning] = useState(false);
    const [isLeaving, setIsLeaving] = useState(false);

    const handleBack = () => {
        setIsLeaving(true);
        setIsTransitioning(true);
        setTimeout(() => {
            navigate('/', { state: { skipSplash: true } });
        }, 2200);
    };

    const pillars = [
        {
            icon: <Leaf className="w-7 h-7" />,
            title: "Zero-Waste Cooking",
            description: "We help you turn leftover vegetables, pantry staples, and spices already in your kitchen into complete, flavorful meals."
        },
        {
            icon: <Sparkles className="w-7 h-7" />,
            title: "Personalized by Dr. Foodie",
            description: "Every recipe adapts to your exact cuisine style, spice rack, servings, and dietary preferences in seconds."
        },
        {
            icon: <HeartPulse className="w-7 h-7" />,
            title: "Transparent Nutrition",
            description: "Understand calories, protein, carbs, fat, fiber, and age-group suitability for every dish before you cook."
        },
        {
            icon: <Calendar className="w-7 h-7" />,
            title: "Effortless Meal Planning",
            description: "Save your favorite creations, organize weekly or monthly calendars, and share your culinary masterpieces with the community."
        }
    ];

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
                {/* Hero */}
                <section className="py-10 md:py-12 px-6 md:px-12 bg-brand-light/50 border-b border-brand-primary/10">
                    <div className="max-w-4xl mx-auto text-center">
                        <div className="w-16 h-16 rounded-2xl bg-brand-accent/10 flex items-center justify-center mx-auto mb-6 text-brand-accent">
                            <ChefHat className="w-8 h-8" />
                        </div>
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-brand-dark mb-6">
                            Cooking Smarter with <span className="text-brand-accent italic">MyDishWizard</span>
                        </h1>
                        <p className="text-lg md:text-xl text-brand-dark/70 leading-relaxed max-w-2xl mx-auto">
                            We believe great homemade meals shouldn&apos;t require endless grocery runs or guesswork—just the ingredients already waiting in your kitchen.
                        </p>
                    </div>
                </section>

                {/* Story & Pillars */}
                <section className="py-8 md:py-10 px-6 md:px-12">
                    <div className="max-w-5xl mx-auto space-y-10">
                        <div className="bg-white/60 backdrop-blur-sm p-8 md:p-10 rounded-[2rem] border border-brand-primary/10 shadow-sm text-brand-dark/80 text-base md:text-lg leading-relaxed space-y-4">
                            <h2 className="text-2xl font-bold text-brand-dark">Our Story & Mission</h2>
                            <p>
                                Every day, home cooks open their fridge wondering what to make with a handful of ingredients. MyDishWizard was built to solve that exact moment—combining smart culinary guidance, regional flavor awareness, and practical nutrition tracking into one simple kitchen companion.
                            </p>
                            <p>
                                Whether you are preparing a quick 15-minute weeknight dinner or planning a balanced week of meals for your family, Dr. Foodie helps you cook confidently with clear step-by-step instructions.
                            </p>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6">
                            {pillars.map((item, idx) => (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: idx * 0.08 }}
                                    className="bg-white/50 p-8 rounded-3xl border border-brand-primary/10 flex flex-col gap-4"
                                >
                                    <div className="w-12 h-12 rounded-2xl bg-brand-primary/10 flex items-center justify-center text-brand-accent">
                                        {item.icon}
                                    </div>
                                    <h3 className="text-xl font-bold text-brand-dark">{item.title}</h3>
                                    <p className="text-brand-dark/70 leading-relaxed text-sm md:text-base">{item.description}</p>
                                </motion.div>
                            ))}
                        </div>

                        {/* CTA */}
                        <div className="bg-brand-dark rounded-[2rem] p-8 md:p-12 text-white text-center shadow-xl">
                            <Users className="w-10 h-10 text-brand-accent mx-auto mb-4" />
                            <h2 className="text-2xl md:text-3xl font-bold mb-4">Join Our Home-Cooking Community</h2>
                            <p className="text-white/70 mb-8 max-w-xl mx-auto text-sm md:text-base leading-relaxed">
                                Explore recipes shared by fellow foodies or get in touch with our team anytime.
                            </p>
                            <div className="flex flex-wrap justify-center gap-4">
                                <button
                                    onClick={() => navigate('/explore-recipes')}
                                    className="px-7 py-3.5 rounded-xl bg-brand-accent text-white font-bold hover:bg-brand-primary transition-all shadow-lg cursor-pointer"
                                >
                                    Explore Recipes
                                </button>
                                <button
                                    onClick={() => navigate('/contact-us')}
                                    className="px-7 py-3.5 rounded-xl bg-white text-brand-dark font-bold hover:bg-brand-light transition-all cursor-pointer"
                                >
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

export default AboutUs;
