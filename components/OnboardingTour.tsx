'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight, ChevronLeft, X, Check, Award, Compass } from 'lucide-react';

interface Step {
    selector?: string;
    title: string;
    desc: string;
    targetName?: string;
}

export function OnboardingTour() {
    const [activeStep, setActiveStep] = useState<number>(-1); // -1 means welcome prompt, >= 0 are tour steps
    const [isCompleted, setIsCompleted] = useState<boolean>(true);
    const [rect, setRect] = useState<{ x: number; y: number; w: number; h: number } | null>(null);

    const tourSteps: Step[] = [
        {
            title: "Welcome to Oja",
            desc: "Take a quick tour of your workspace to see how to manage incoming jobs, set your availability, and track your payouts.",
        },
        {
            selector: "#tour-worker-home",
            targetName: "Home Dashboard",
            title: "Your Command Center",
            desc: "Your primary overview. Check daily schedules, new job requests, active balances, and recent client activity at a glance.",
        },
        {
            selector: "#tour-worker-jobs",
            targetName: "Job Requests",
            title: "Manage Bookings & Offers",
            desc: "Review incoming client requests, submit proposals, and confirm bookings. Every job is backed by guaranteed escrow protection.",
        },
        {
            selector: "#tour-worker-calendar",
            targetName: "Availability & Calendar",
            title: "Set Your Hours",
            desc: "Keep your calendar up to date, organize confirmed appointments, and block out off-duty days so clients know when you're available.",
        },
        {
            selector: "#tour-worker-messages",
            targetName: "Client Messages",
            title: "Direct Client Communication",
            desc: "Message clients directly, clarify job details, send progress photos, and coordinate arrival times in real time.",
        },
        {
            selector: "#tour-worker-profile",
            targetName: "Profile & Payouts",
            title: "Profile & Bank Payouts",
            desc: "Manage your public profile, review client feedback, configure direct deposit accounts, and manage your service specialties.",
        },
        {
            title: "You're all set",
            desc: "Your profile is ready to receive bookings and connect with clients. Welcome to the Oja professional community.",
        }
    ];

    useEffect(() => {
        // The onboarding page asks for the tour by setting a flag (and firing an event, since this component is already mounted).
        const start = () => {
            if (localStorage.getItem('oja_worker_tour_pending') !== 'true') return;
            localStorage.removeItem('oja_worker_tour_pending'); // consume so it doesn't re-fire on refresh
            setIsCompleted(false);
            setActiveStep(0);
        };
        // localStorage only exists in the browser, so the flag is read after mount.
        start();
        window.addEventListener('oja:start-tour', start);
        return () => window.removeEventListener('oja:start-tour', start);
    }, []);

    const currentStep = tourSteps[activeStep];

    // Update target bounding box bounds dynamically
    const updateRect = () => {
        if (!currentStep || !currentStep.selector) {
            setRect(null);
            return;
        }
        const element = document.querySelector(currentStep.selector);
        if (element) {
            const elRect = element.getBoundingClientRect();
            // Scroll into view if needed
            if (activeStep > 0 && activeStep < tourSteps.length - 1) {
                element.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            setRect({
                x: elRect.left,
                y: elRect.top,
                w: elRect.width,
                h: elRect.height,
            });
        } else {
            setRect(null);
        }
    };

    useEffect(() => {
        if (activeStep >= 0 && activeStep < tourSteps.length) {
            // Let any page routing or animation complete first, then get position
            const timeout = setTimeout(updateRect, 300);
            window.addEventListener('resize', updateRect);
            window.addEventListener('scroll', updateRect);
            return () => {
                clearTimeout(timeout);
                window.removeEventListener('resize', updateRect);
                window.removeEventListener('scroll', updateRect);
            };
        }
    // updateRect/tourSteps are recreated every render and only read the DOM; re-running on activeStep is the intent.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeStep]);

    const handleNext = () => {
        if (activeStep < tourSteps.length - 1) {
            setActiveStep(prev => prev + 1);
        } else {
            handleComplete();
        }
    };

    const handleBack = () => {
        if (activeStep > 0) {
            setActiveStep(prev => prev - 1);
        }
    };

    const handleComplete = () => {
        localStorage.setItem('oja_worker_tour_completed', 'true');
        localStorage.removeItem('oja_worker_tour_pending'); // safety clean
        setIsCompleted(true);
    };

    if (isCompleted || activeStep === -1) return null;

    // Determine card placement coordinates styles
    const centered = { position: 'fixed' as const, inset: 0, margin: 'auto', height: 'fit-content' };
    const getCardStyle = () => {
        if (!rect) {
            // Centred with auto margins rather than a translate: motion's scale animation owns `transform`.
            return centered;
        }

        const spaceBelow = window.innerHeight - (rect.y + rect.h);
        const spaceAbove = rect.y;

        if (spaceBelow > 260) {
            return {
                top: rect.y + rect.h + 16,
                left: Math.max(16, Math.min(window.innerWidth - Math.min(340, window.innerWidth - 32) - 16, rect.x + rect.w / 2 - 170)),
                position: 'fixed' as const,
            };
        } else if (spaceAbove > 260) {
            return {
                top: rect.y - 240,
                left: Math.max(16, Math.min(window.innerWidth - Math.min(340, window.innerWidth - 32) - 16, rect.x + rect.w / 2 - 170)),
                position: 'fixed' as const,
            };
        } else {
            // Centred with auto margins rather than a translate: motion's scale animation owns `transform`.
            return centered;
        }
    };

    return (
        <div className="fixed inset-0 z-[99999] pointer-events-none">
            {/* Spotlight Canvas Mask */}
            <AnimatePresence>
                {rect ? (
                    <motion.svg
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 w-full h-full pointer-events-auto"
                    >
                        <defs>
                            <mask id="tour-spotlight-mask">
                                <rect width="100%" height="100%" fill="white" />
                                <rect
                                    x={rect.x - 8}
                                    y={rect.y - 8}
                                    width={rect.w + 16}
                                    height={rect.h + 16}
                                    rx="16"
                                    ry="16"
                                    fill="black"
                                />
                            </mask>
                        </defs>
                        <rect
                            width="100%"
                            height="100%"
                            fill="rgba(15, 23, 42, 0.7)"
                            mask="url(#tour-spotlight-mask)"
                        />
                    </motion.svg>
                ) : (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.7 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-slate-900 pointer-events-auto"
                    />
                )}
            </AnimatePresence>

            {/* Guide detail Card bubble popup */}
            <motion.div
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                style={getCardStyle()}
                className="w-[340px] max-w-[calc(100vw-32px)] bg-white dark:bg-slate-900 rounded-[32px] p-6 shadow-2xl border border-slate-200/50 dark:border-white/10 pointer-events-auto select-none"
            >
                <div className="flex justify-between items-start mb-4">
                    <span className="text-[10px] font-black uppercase tracking-wider text-oja-teal bg-oja-teal/10 px-2.5 py-1 rounded-full dark:text-oja-seafoam">
                        {activeStep === 0 ? "Getting Started" : activeStep === tourSteps.length - 1 ? "Completed" : `Step ${activeStep} of ${tourSteps.length - 2}`}
                    </span>
                    <button
                        onClick={handleComplete}
                        className="text-slate-500 dark:text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 rounded-full hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
                    >
                        <X size={16} />
                    </button>
                </div>

                {activeStep === 0 && (
                    <div className="w-12 h-12 bg-oja-teal/10 rounded-2xl flex items-center justify-center text-oja-teal dark:text-oja-seafoam mb-4">
                        <Compass size={24} className="animate-spin-slow" />
                    </div>
                )}

                {activeStep === tourSteps.length - 1 && (
                    <div className="w-12 h-12 bg-emerald-50 text-emerald-500 rounded-2xl flex items-center justify-center mb-4">
                        <Award size={24} />
                    </div>
                )}

                <h3 className="text-lg font-black text-slate-800 dark:text-white mb-2 leading-tight">
                    {currentStep.title}
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed mb-6">
                    {currentStep.desc}
                </p>

                <div className="flex items-center justify-between border-t border-slate-100 dark:border-white/5 pt-4">
                    <div className="flex gap-1">
                        {tourSteps.slice(0, tourSteps.length).map((_, i) => (
                            <div
                                key={i}
                                className={`w-1.5 h-1.5 rounded-full transition-colors ${i === activeStep ? 'bg-oja-teal dark:bg-oja-seafoam' : 'bg-slate-200 dark:bg-white/10'}`}
                            />
                        ))}
                    </div>

                    <div className="flex items-center gap-2">
                        {activeStep > 0 && (
                            <button
                                onClick={handleBack}
                                className="flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition-colors"
                            >
                                <ChevronLeft size={16} /> Back
                            </button>
                        )}
                        <button
                            onClick={handleNext}
                            className="bg-slate-900 text-white dark:bg-white dark:text-slate-900 px-4 py-2 rounded-xl text-xs font-bold hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5 shadow-md"
                        >
                            {activeStep === 0 ? "Let's Go" : activeStep === tourSteps.length - 1 ? (
                                <>Finish <Check size={14} /></>
                            ) : (
                                <>Next <ChevronRight size={14} /></>
                            )}
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
