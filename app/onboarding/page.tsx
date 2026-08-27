"use client";

import { useState } from 'react';
import { ChevronLeft, Camera, Check, Upload, User, Briefcase, FileText, CreditCard, Sparkles, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [activeToast, setActiveToast] = useState<string | null>(null);

  // Form values
  const [legalName, setLegalName] = useState('Alex Walker');
  const [emailAddress, setEmailAddress] = useState('alex.walker@provider.com');
  const [phoneNumber, setPhoneNumber] = useState('+1 (555) 234-8901');
  const [selectedSkills, setSelectedSkills] = useState<string[]>(['Cleaning', 'Electrical']);
  const [idUploaded, setIdUploaded] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [bankName, setBankName] = useState('PNC Bank');
  const [routingNumber, setRoutingNumber] = useState('021000021');
  const [accountNumber, setAccountNumber] = useState('1234567890');

  const totalSteps = 5;

  const showToast = (message: string) => {
    setActiveToast(message);
    setTimeout(() => setActiveToast(null), 3000);
  };

  const handleToggleSkill = (skill: string) => {
    if (selectedSkills.includes(skill)) {
      setSelectedSkills(selectedSkills.filter(s => s !== skill));
    } else {
      setSelectedSkills([...selectedSkills, skill]);
    }
  };

  const handleUploadFile = () => {
    setIsUploading(true);
    setTimeout(() => {
      setIsUploading(false);
      setIdUploaded(true);
      showToast('📄 Government ID uploaded and scanned successfully!');
    }, 1200);
  };

  const handleSubmitApplication = () => {
    // Write bank details so payouts page reads it
    if (typeof window !== 'undefined') {
      localStorage.setItem('oja_bank_details', JSON.stringify({
        bankName,
        accountNumber
      }));
      localStorage.setItem('oja_worker_auth', 'true');
      // Signal the dashboard to launch the onboarding tour
      localStorage.removeItem('oja_worker_tour_completed');
      localStorage.setItem('oja_worker_tour_pending', 'true');
    }
    setStep(5);
  };

  const nextStep = () => {
    if (step === 1 && (!legalName || !emailAddress || !phoneNumber)) {
      showToast('⚠️ Please enter all basic details to continue.');
      return;
    }
    if (step === 2 && selectedSkills.length === 0) {
      showToast('⚠️ Please select at least one skill offer.');
      return;
    }
    if (step === 3 && !idUploaded) {
      showToast('⚠️ Please scan/upload your Government ID first.');
      return;
    }
    if (step === 4 && (!routingNumber || !accountNumber)) {
      showToast('⚠️ Bank details are required to configure deposits.');
      return;
    }

    if (step === 4) {
      handleSubmitApplication();
    } else {
      setStep(prev => prev + 1);
    }
  };

  const prevStep = () => setStep(prev => Math.max(prev - 1, 1));

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-5"
          >
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-11 h-11 rounded-2xl bg-oja-teal/10 dark:bg-oja-seafoam/10 text-oja-teal dark:text-oja-seafoam flex items-center justify-center shrink-0">
                <User size={20} />
              </div>
              <div>
                <h2 className="text-lg font-black text-slate-900 dark:text-white leading-tight">Verify Basic Info</h2>
                <p className="text-xs text-slate-500">Confirm your legal profile naming and coordinates</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-bold text-slate-450 dark:text-slate-350 block mb-1">Full Legal Name</label>
                <input
                  type="text"
                  value={legalName}
                  onChange={(e) => setLegalName(e.target.value)}
                  placeholder="Full Legal Name"
                  className="w-full bg-slate-50 dark:bg-oja-surface-dark border border-slate-205 dark:border-white/10 rounded-2xl px-4 py-3.5 text-xs font-semibold outline-none focus:ring-2 focus:ring-oja-teal dark:text-white"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-455 dark:text-slate-345 block mb-1">Email Address</label>
                <input
                  type="email"
                  value={emailAddress}
                  onChange={(e) => setEmailAddress(e.target.value)}
                  placeholder="Email Address"
                  className="w-full bg-slate-50 dark:bg-oja-surface-dark border border-slate-205 dark:border-white/10 rounded-2xl px-4 py-3.5 text-xs font-semibold outline-none focus:ring-2 focus:ring-oja-teal dark:text-white"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-460 dark:text-slate-340 block mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="Phone Number"
                  className="w-full bg-slate-50 dark:bg-oja-surface-dark border border-slate-205 dark:border-white/10 rounded-2xl px-4 py-3.5 text-xs font-semibold outline-none focus:ring-2 focus:ring-oja-teal dark:text-white"
                />
              </div>
            </div>
          </motion.div>
        );
      case 2:
        return (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-11 h-11 rounded-2xl bg-oja-teal/10 dark:bg-oja-seafoam/10 text-oja-teal dark:text-oja-seafoam flex items-center justify-center shrink-0">
                <Briefcase size={20} />
              </div>
              <div>
                <h2 className="text-lg font-black text-slate-900 dark:text-white leading-tight">Select Services Offer</h2>
                <p className="text-xs text-slate-500">Pick active skills to build initial service lists</p>
              </div>
            </div>

            <p className="text-xs text-slate-500 mb-2">Check each category matching your professional experience. You can edit rates and custom specs later.</p>

            <div className="grid grid-cols-2 gap-3">
              {['Cleaning', 'Plumbing', 'Electrical', 'Moving Help', 'TV Assembly', 'Cabinet Painting'].map(skill => {
                const isSelected = selectedSkills.includes(skill);
                return (
                  <button
                    type="button"
                    key={skill}
                    onClick={() => handleToggleSkill(skill)}
                    className={`flex items-center justify-between p-4 rounded-2xl border transition-all text-left outline-none ${isSelected
                      ? 'border-oja-teal bg-oja-teal/5 dark:border-oja-seafoam dark:bg-oja-seafoam/5 shadow-sm'
                      : 'border-slate-200 dark:border-white/10 hover:border-slate-300'
                      }`}
                  >
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{skill}</span>
                    <div className={`w-5 h-5 rounded-lg border flex items-center justify-center shrink-0 ${isSelected ? 'bg-oja-teal border-oja-teal dark:bg-oja-seafoam dark:border-oja-seafoam text-white' : 'border-slate-300'
                      }`}>
                      {isSelected && <Check size={12} className="stroke-[3px]" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.div>
        );
      case 3:
        return (
          <motion.div
            key="step3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-11 h-11 rounded-2xl bg-oja-teal/10 dark:bg-oja-seafoam/10 text-oja-teal dark:text-oja-seafoam flex items-center justify-center shrink-0">
                <FileText size={20} />
              </div>
              <div>
                <h2 className="text-lg font-black text-slate-900 dark:text-white leading-tight">Identity Scan</h2>
                <p className="text-xs text-slate-500">Government-issued document verification</p>
              </div>
            </div>

            <p className="text-xs text-slate-500">Upload a crisp photo of your passport page or drivers license to protect bookings.</p>

            <div
              onClick={handleUploadFile}
              className={`border-2 border-dashed rounded-3xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all hover:bg-slate-50 dark:hover:bg-white/5 bg-slate-50/50 dark:bg-oja-surface-dark/40 ${idUploaded ? 'border-emerald-500 bg-emerald-500/5' : 'border-slate-260 dark:border-white/20'
                }`}
            >
              {isUploading ? (
                <div className="flex flex-col items-center">
                  <div className="h-10 w-10 border-4 border-oja-teal border-t-transparent rounded-full animate-spin mb-3"></div>
                  <p className="text-xs font-bold text-slate-600 dark:text-slate-350">Scanning ID barcode...</p>
                </div>
              ) : idUploaded ? (
                <div className="flex flex-col items-center text-emerald-600 dark:text-emerald-400">
                  <div className="w-14 h-14 bg-emerald-100 dark:bg-emerald-950/40 rounded-full flex items-center justify-center mb-4">
                    <Check size={28} />
                  </div>
                  <h3 className="font-extrabold text-sm mb-1">ID Authenticated</h3>
                  <p className="text-[11px] text-emerald-650 opacity-80">Alex Walker - NYC DL matches profile</p>
                </div>
              ) : (
                <>
                  <div className="w-14 h-14 bg-oja-teal/10 dark:bg-oja-seafoam/10 rounded-full flex items-center justify-center mb-4 text-oja-teal dark:text-oja-seafoam">
                    <Camera size={24} />
                  </div>
                  <h3 className="font-extrabold text-slate-900 dark:text-white text-sm">Scan Driver's License or ID</h3>
                  <p className="text-[11px] text-slate-550 mt-1">Accepts JPG, PNG under 10MB</p>
                </>
              )}
            </div>

            <div className="bg-amber-50 dark:bg-amber-950/20 text-amber-850 dark:text-amber-400 p-4 rounded-2xl flex gap-3 text-xs border border-amber-200/50">
              <AlertCircle size={18} className="shrink-0 text-amber-600" />
              <span>Oja uses secure encryption to store credentials. Your uploaded verification ID is never shared with portal customers.</span>
            </div>
          </motion.div>
        );
      case 4:
        return (
          <motion.div
            key="step4"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-11 h-11 rounded-2xl bg-oja-teal/10 dark:bg-oja-seafoam/10 text-oja-teal dark:text-oja-seafoam flex items-center justify-center shrink-0">
                <CreditCard size={20} />
              </div>
              <div>
                <h2 className="text-lg font-black text-slate-900 dark:text-white leading-tight">Linked Payout Account</h2>
                <p className="text-xs text-slate-500">Enable deposits and instant withdrawals</p>
              </div>
            </div>

            <p className="text-xs text-slate-500 mb-2">Input details for direct business deposits. Bank accounts are processed via secure microdeposits.</p>

            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-bold text-slate-455 block mb-1">Financial Institution / Bank Name</label>
                <input
                  type="text"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  placeholder="e.g. PNC Bank"
                  className="w-full bg-slate-50 dark:bg-oja-surface-dark border border-slate-205 dark:border-white/10 rounded-2xl px-4 py-3.5 text-xs font-semibold outline-none focus:ring-2 focus:ring-oja-teal dark:text-white"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-460 block mb-1">Routing Transit Number</label>
                <input
                  type="text"
                  value={routingNumber}
                  onChange={(e) => setRoutingNumber(e.target.value.replace(/\D/g, '').slice(0, 9))}
                  placeholder="9-Digit routing number"
                  className="w-full bg-slate-50 dark:bg-oja-surface-dark border border-slate-205 dark:border-white/10 rounded-2xl px-4 py-3.5 text-xs font-semibold outline-none focus:ring-2 focus:ring-oja-teal dark:text-white"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-465 block mb-1">Checking Account Number</label>
                <input
                  type="text"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, '').slice(0, 12))}
                  placeholder="10-to-12 digit account number"
                  className="w-full bg-slate-50 dark:bg-oja-surface-dark border border-slate-205 dark:border-white/10 rounded-2xl px-4 py-3.5 text-xs font-semibold outline-none focus:ring-2 focus:ring-oja-teal dark:text-white"
                />
              </div>
            </div>
          </motion.div>
        );
      case 5:
        return (
          <motion.div
            key="step5"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-8 space-y-4"
          >
            <div className="w-20 h-20 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-2 shadow-inner">
              <Check size={40} className="stroke-[3px]" />
            </div>
            <h2 className="text-2xl font-black dark:text-white tracking-tight">Onboarding Registered!</h2>
            <p className="text-slate-500 text-xs max-w-[280px] mx-auto leading-relaxed">
              Your credentials match Oja registry databases perfectly. Platform commission bonus is active on your portal setup.
            </p>

            <div className="pt-4">
              <Link
                href="/"
                className="bg-oja-teal hover:bg-oja-teal/90 text-white font-bold text-xs py-3.5 px-8 rounded-2xl shadow-xl transition-all active:scale-95 inline-block"
              >
                Go to Dashboard
              </Link>
            </div>
          </motion.div>
        );
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-oja-bg-dark pb-16">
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

      {/* Decorative blobs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-oja-teal/5 rounded-full blur-3xl pointer-events-none -translate-y-1/2" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-oja-orange/5 rounded-full blur-3xl pointer-events-none translate-y-1/2" />

      {/* Header */}
      <header className="px-4 py-5 flex items-center border-b border-slate-100 dark:border-white/5 sticky top-0 bg-white dark:bg-oja-bg-dark z-45">
        {step > 1 && step < 5 ? (
          <button onClick={prevStep} className="p-2 -ml-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 transition-colors">
            <ChevronLeft size={20} className="text-slate-900 dark:text-white" />
          </button>
        ) : (
          <Link href="/login" className="p-2 -ml-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 transition-colors">
            <ChevronLeft size={20} className="text-slate-900 dark:text-white" />
          </Link>
        )}
        <div className="flex-1 px-4">
          <div className="h-2 w-full bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-oja-teal dark:bg-oja-seafoam transition-all duration-500 ease-out rounded-full"
              style={{ width: `${(step / totalSteps) * 100}%` }}
            ></div>
          </div>
        </div>
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">
          Step {step}/{totalSteps}
        </span>
      </header>

      {/* Main card */}
      <div className="max-w-md w-full mx-auto px-4 py-8 flex-1 flex flex-col justify-center relative z-10">
        <div className="bg-white dark:bg-oja-surface-dark/60 rounded-3xl border border-slate-200/60 dark:border-white/10 p-6 sm:p-8 shadow-xl backdrop-blur-md">
          <AnimatePresence mode="wait">
            {renderStep()}
          </AnimatePresence>
        </div>
      </div>

      {/* Footer sticky bar */}
      {step < 5 && (
        <div className="p-4 border-t border-slate-100 dark:border-white/5 pb-safe sticky bottom-0 bg-white dark:bg-oja-bg-dark z-40 max-w-md mx-auto w-full">
          <button
            type="button"
            onClick={nextStep}
            className="w-full bg-oja-teal hover:bg-oja-teal/90 text-white py-4 rounded-2xl font-extrabold text-xs shadow-md transition-all active:scale-95"
          >
            {step === 4 ? 'Complete Onboarding & Verify' : 'Save & Continue'}
          </button>
        </div>
      )}
    </div>
  );
}
