import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Info, HeartPulse, Utensils, ShieldAlert, ExternalLink } from 'lucide-react';
import NavBar from '../components/layout/NavBar';
import Footer from '../components/layout/Footer';
import PageTransitionOverlay from '../animations/pages/PageTransitionOverlay';
import { usePageSEO } from '../shared/hooks/usePageSEO';

const Disclaimer = () => {
    usePageSEO({
        title: 'Disclaimer — Nutrition & Recipe Guidance | MyDishWizard',
        description:
            'Read the MyDishWizard disclaimer regarding recipe suggestions, nutritional estimates, allergen awareness, and general culinary information.',
        keywords: 'MyDishWizard disclaimer, recipe nutrition disclaimer, food allergy notice',
        canonicalPath: '/disclaimer',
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

    const sections = [
        {
            icon: <Utensils className="w-6 h-6" />,
            title: "General Culinary Information",
            content: "All recipes, meal plans, and cooking instructions provided by MyDishWizard and Dr. Foodie are intended for general informational and home-cooking inspiration purposes only. Cooking results may vary depending on ingredient quality, kitchen equipment, and preparation methods."
        },
        {
            icon: <HeartPulse className="w-6 h-6" />,
            title: "Nutritional & Health Disclaimer",
            content: "Nutritional breakdowns (calories, protein, carbs, fat, fiber, and suitability notes) are approximate estimates calculated from standard ingredient databases. They do not constitute medical, dietary, or clinical advice. Always consult a qualified healthcare professional or registered dietitian for specific medical or therapeutic dietary needs."
        },
        {
            icon: <ShieldAlert className="w-6 h-6" />,
            title: "Allergens & Food Safety",
            content: "You are responsible for verifying every ingredient for potential allergens, cross-contamination, and food safety (including safe internal cooking temperatures and freshness). MyDishWizard cannot guarantee that any generated or community-shared recipe is free from specific allergens."
        },
        {
            icon: <ExternalLink className="w-6 h-6" />,
            title: "Community Content & External Links",
            content: "Stories, photos, and taste ratings shared in our Community section reflect individual user experiences. MyDishWizard does not endorse or guarantee the accuracy of third-party links or user-submitted culinary modifications."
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
                {/* Header */}
                <section className="py-10 md:py-12 px-6 md:px-12 bg-brand-light/40 border-b border-brand-primary/10">
                    <div className="max-w-4xl mx-auto text-center">
                        <div className="w-16 h-16 rounded-2xl bg-brand-accent/10 flex items-center justify-center mx-auto mb-6 text-brand-accent">
                            <Info className="w-8 h-8" />
                        </div>
                        <h1 className="text-4xl md:text-5xl font-bold text-brand-dark mb-4">Disclaimer</h1>
                    </div>
                </section>

                {/* Content */}
                <section className="py-8 md:py-10 px-6 md:px-12">
                    <div className="max-w-4xl mx-auto space-y-8">
                        <div className="bg-white/60 backdrop-blur-sm p-8 md:p-10 rounded-[2rem] border border-brand-primary/10 shadow-sm leading-relaxed text-brand-dark/80 text-lg">
                            <p>
                                Please read this disclaimer carefully before using MyDishWizard. By accessing our recipe generator, nutritional insights, meal planner, and community stories, you acknowledge and agree to the terms outlined below.
                            </p>
                        </div>

                        <div className="grid gap-8">
                            {sections.map((section, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: index * 0.08 }}
                                    className="bg-white/40 p-8 rounded-3xl border border-brand-primary/10 flex flex-col md:flex-row gap-6 items-start"
                                >
                                    <div className="w-12 h-12 rounded-2xl bg-brand-primary/10 flex items-center justify-center text-brand-accent shrink-0">
                                        {section.icon}
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-bold text-brand-dark mb-3">{section.title}</h2>
                                        <p className="text-brand-dark/70 leading-relaxed">{section.content}</p>
                                    </div>
                                </motion.div>
                            ))}
                        </div>

                        <div className="bg-brand-dark rounded-[2rem] p-8 md:p-12 text-white text-center shadow-xl">
                            <h2 className="text-2xl font-bold mb-4 italic">Have Questions About Our Recipes?</h2>
                            <p className="text-white/70 mb-8 max-w-xl mx-auto text-sm leading-relaxed">
                                If you notice an issue with a recipe, nutritional estimate, or community post, please reach out to our team.
                            </p>
                            <button
                                onClick={() => navigate('/contact-us')}
                                className="px-8 py-4 rounded-xl bg-brand-accent text-white font-bold hover:bg-brand-primary transition-all shadow-lg cursor-pointer"
                            >
                                Contact Us
                            </button>
                        </div>
                    </div>
                </section>

                <Footer />
            </motion.div>
        </div>
    );
};

export default Disclaimer;
