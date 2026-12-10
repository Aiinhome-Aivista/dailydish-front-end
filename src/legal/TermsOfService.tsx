import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileText, CheckCircle2, UserCheck, Users, Ban, Scale } from 'lucide-react';
import NavBar from '../components/layout/NavBar';
import Footer from '../components/layout/Footer';
import PageTransitionOverlay from '../animations/pages/PageTransitionOverlay';
import { usePageSEO } from '../shared/hooks/usePageSEO';

const TermsOfService = () => {
    usePageSEO({
        title: 'Terms of Service — Usage & Guidelines | MyDishWizard',
        description:
            'Review the MyDishWizard Terms of Service covering account usage, recipe generation, community sharing guidelines, and service terms.',
        keywords: 'MyDishWizard terms of service, terms and conditions, recipe platform rules',
        canonicalPath: '/terms-of-service',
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
            icon: <CheckCircle2 className="w-6 h-6" />,
            title: "Acceptance of Terms",
            content: "By accessing or using MyDishWizard, you agree to be bound by these Terms of Service and our Privacy Policy. If you do not agree with any part of these terms, please discontinue use of the platform."
        },
        {
            icon: <UserCheck className="w-6 h-6" />,
            title: "User Accounts & Responsibilities",
            content: "You are responsible for maintaining the confidentiality of your account credentials and for all activity under your account. Please provide accurate registration details and notify us immediately of any unauthorized access."
        },
        {
            icon: <Users className="w-6 h-6" />,
            title: "Community Content & Submissions",
            content: "When you share recipes, photos, ratings, or stories to the MyDishWizard Community, you retain ownership of your original content while granting us a non-exclusive license to display, moderate, and feature it on the platform."
        },
        {
            icon: <Ban className="w-6 h-6" />,
            title: "Prohibited Conduct",
            content: "You agree not to misuse the platform, submit harmful, abusive, or misleading content, attempt unauthorized access to backend systems, or scrape/automate bulk requests that degrade service availability for other users."
        },
        {
            icon: <Scale className="w-6 h-6" />,
            title: "Limitation of Liability",
            content: "MyDishWizard is provided on an 'as-is' and 'as-available' basis. To the fullest extent permitted by law, MyDishWizard Inc. shall not be liable for any indirect, incidental, or consequential damages resulting from use of the service."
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
                            <FileText className="w-8 h-8" />
                        </div>
                        <h1 className="text-4xl md:text-5xl font-bold text-brand-dark mb-4">Terms of Service</h1>
                    </div>
                </section>

                {/* Content */}
                <section className="py-8 md:py-10 px-6 md:px-12">
                    <div className="max-w-4xl mx-auto space-y-8">
                        <div className="bg-white/60 backdrop-blur-sm p-8 md:p-10 rounded-[2rem] border border-brand-primary/10 shadow-sm leading-relaxed text-brand-dark/80 text-lg">
                            <p>
                                Welcome to MyDishWizard. These Terms of Service govern your access to and use of our website, recipe generator, Dr. Foodie assistant, meal planner, and community features.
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
                            <h2 className="text-2xl font-bold mb-4 italic">Need Clarification on Our Terms?</h2>
                            <p className="text-white/70 mb-8 max-w-xl mx-auto text-sm leading-relaxed">
                                Reach out to our support team anytime if you have questions regarding these Terms of Service.
                            </p>
                            <button
                                onClick={() => navigate('/contact-us')}
                                className="px-8 py-4 rounded-xl bg-brand-accent text-white font-bold hover:bg-brand-primary transition-all shadow-lg cursor-pointer"
                            >
                                Contact Support
                            </button>
                        </div>
                    </div>
                </section>

                <Footer />
            </motion.div>
        </div>
    );
};

export default TermsOfService;
