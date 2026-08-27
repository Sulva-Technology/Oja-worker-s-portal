"use client";

import { useState } from 'react';
import { ChevronLeft, Search, MessageCircle, FileText, Phone, Sparkles, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';

interface FaqItem {
  question: string;
  answer: string;
}

const faqsList: FaqItem[] = [
  {
    question: "How do I get paid?",
    answer: "Whenever you complete a service, the client's escrowed funds are released. Standard processing takes 1 to 2 business days to clear, after which you can request an instant transfer directly to your verified bank account via the Earnings tab."
  },
  {
    question: "What happens if I need to cancel a job?",
    answer: "If you must cancel, please notify the customer as early as possible using the messages system. Frequent late cancellations (less than 24 hours notice) may temporarily reduce your provider acceptance rate score and impact search ranking."
  },
  {
    question: "How do I update my service area?",
    answer: "Navigate to your Profile -> Service Area tab. There, you can input your main ZIP code and adjust the slider to set a travel radius between 5 and 50 miles. Incoming job alerts will adapt to your new area automatically."
  },
  {
    question: "How is my rating calculated?",
    answer: "Your rating is the average score left by customers after completed sessions. Retaining a rating above 4.8 unlocks Platinum status perks, offering bonuses like a 0% platform commission fee."
  },
  {
    question: "Can I manage multiple skill categories?",
    answer: "Yes! Under Profile -> Services & Rate, you can list as many custom services as you possess. You can set different hourly prices for electrical work vs plumbing services or house cleaning."
  }
];

export default function HelpPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [activeToast, setActiveToast] = useState<string | null>(null);

  const showToast = (message: string) => {
    setActiveToast(message);
    setTimeout(() => setActiveToast(null), 3500);
  };

  const handleSupportAction = (type: 'chat' | 'phone') => {
    if (type === 'chat') {
      showToast("💬 Connecting to Oja Priority Chat Support Coordinator...");
    } else {
      showToast("📞 Dialing pro support line: +1 (800) 555-OJA-PRO...");
    }
  };

  const toggleAccordion = (index: number) => {
    setExpandedIndex(prev => (prev === index ? null : index));
  };

  const filteredFaqs = faqsList.filter(faq =>
    faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-oja-bg-dark pb-32">
      {/* Toast Notification */}
      <AnimatePresence>
        {activeToast && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-5 left-4 right-4 z-50 max-w-md mx-auto bg-slate-900 text-white dark:bg-white dark:text-slate-900 p-4 rounded-2xl shadow-2xl flex items-center gap-3 border border-slate-700/40 text-xs font-semibold"
          >
            <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
            <span className="flex-1">{activeToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="bg-white dark:bg-oja-surface-dark border-b border-slate-200/60 dark:border-white/10 sticky top-0 z-40 px-4 sm:px-6 lg:px-8 py-5">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <Link href="/profile" className="p-2 rounded-2xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 transition-colors">
            <ChevronLeft size={20} className="text-slate-900 dark:text-white" />
          </Link>
          <div>
            <h1 className="text-xl font-black text-slate-900 dark:text-white">Help & Support Center</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">Search guides, answers, and get direct assistance</p>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <div className="max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">

        {/* Search */}
        <div className="relative">
          <input
            type="text"
            placeholder="Search FAQs, cancellation policies, pricing guides..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white dark:bg-oja-surface-dark border border-slate-200 dark:border-white/10 rounded-2xl py-3.5 pl-10 pr-4 text-xs font-medium text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-oja-teal shadow-sm placeholder-slate-400 transition-all"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        </div>

        {/* Support Grid options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            onClick={() => handleSupportAction('chat')}
            className="bg-white dark:bg-oja-surface-dark p-5 rounded-3xl shadow-sm border border-slate-200/60 dark:border-white/10 flex flex-col items-center justify-center text-center hover:bg-slate-50 dark:hover:bg-white/5 transition-all cursor-pointer active:scale-95 outline-none select-none group"
          >
            <div className="w-12 h-12 bg-oja-teal/10 text-oja-teal dark:text-oja-seafoam rounded-2xl flex items-center justify-center mb-3">
              <MessageCircle size={22} />
            </div>
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white group-hover:text-oja-teal transition-colors">Start Support Chat</h3>
            <p className="text-[11px] text-slate-500 mt-1">Average connection time: Under 2 mins</p>
          </button>

          <button
            onClick={() => handleSupportAction('phone')}
            className="bg-white dark:bg-oja-surface-dark p-5 rounded-3xl shadow-sm border border-slate-200/60 dark:border-white/10 flex flex-col items-center justify-center text-center hover:bg-slate-50 dark:hover:bg-white/5 transition-all cursor-pointer active:scale-95 outline-none select-none group"
          >
            <div className="w-12 h-12 bg-oja-orange/10 text-oja-orange rounded-2xl flex items-center justify-center mb-3">
              <Phone size={22} />
            </div>
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white group-hover:text-oja-orange transition-colors font-bold">Call Priority Line</h3>
            <p className="text-[11px] text-slate-500 mt-1">Direct voice call toll-free for pros</p>
          </button>
        </div>

        {/* FAQ List Accordion */}
        <div className="space-y-3">
          <h2 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider px-2">Frequently Asked Questions</h2>
          <div className="bg-white dark:bg-oja-surface-dark rounded-3xl overflow-hidden shadow-sm border border-slate-200/60 dark:border-white/10 divide-y divide-slate-100 dark:divide-white/5">
            {filteredFaqs.length > 0 ? (
              filteredFaqs.map((faq, idx) => (
                <div key={idx}>
                  <button
                    onClick={() => toggleAccordion(idx)}
                    className="w-full flex items-center justify-between p-5 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors text-left outline-none font-bold"
                  >
                    <div className="flex items-center text-xs sm:text-sm text-slate-800 dark:text-slate-100 pr-4 leading-tight">
                      <FileText size={16} className="text-slate-400 mr-3 shrink-0" />
                      {faq.question}
                    </div>
                    <ChevronDown size={18} className={`text-slate-400 shrink-0 transition-transform ${expandedIndex === idx ? 'rotate-180' : ''}`} />
                  </button>

                  <AnimatePresence>
                    {expandedIndex === idx && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="px-5 pb-5 pt-0 bg-slate-50/50 dark:bg-oja-bg-dark/20 text-xs text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-white/5 p-4"
                      >
                        <div className="pt-3">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                No matching FAQ items found for &ldquo;{searchQuery}&rdquo;. Try asking another way or contact support.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
