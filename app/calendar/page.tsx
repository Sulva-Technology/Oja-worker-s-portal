"use client";

import { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, MapPin, Clock, X, Sparkles, AlertCircle, Calendar, CalendarCheck2, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';

interface ScheduleItem {
  id: string;
  title: string;
  customer: string;
  time: string;
  status: 'confirmed' | 'pending' | 'blocked';
  location: string;
  description?: string;
  payout?: number;
  dateKey: number; // Day of month 1-31
}

const initialSchedule: ScheduleItem[] = [
  { id: 'sc_1', title: 'Deep Cleaning Service', customer: 'Sarah Jenkins', time: '09:00 AM - 12:00 PM', status: 'confirmed', location: '123 Main St, Brooklyn, NY', description: 'Deep clean kitchen and bathrooms. Please vacuum the entryway rug.', payout: 180, dateKey: 24 },
  { id: 'sc_2', title: 'Emergency Plumbing Fix', customer: 'Marcus Cole', time: '02:30 PM - 04:00 PM', status: 'pending', location: '456 Oak Ave, Queens, NY', description: 'Leaky faucet in main bathroom needs washers replaced and pipe tightening.', payout: 110, dateKey: 24 },
  { id: 'sc_3', title: 'Electrical Panel Maintenance', customer: 'Elena Rodriguez', time: '10:00 AM - 01:00 PM', status: 'confirmed', location: '789 Elm St, Manhattan, NY', description: 'Review legacy subpanel and label all 20 breakers clearly.', payout: 250, dateKey: 26 }
];

export default function CalendarPage() {
  const [view, setView] = useState<'Weekly' | 'Monthly'>('Weekly');
  const [selectedDate, setSelectedDate] = useState(24); // Selected active October day
  const [schedule, setSchedule] = useState<ScheduleItem[]>(initialSchedule);

  // Modals / Toasts
  const [activeToast, setActiveToast] = useState<string | null>(null);
  const [isTimeoffModalOpen, setIsTimeoffModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [activeJobDetails, setActiveJobDetails] = useState<ScheduleItem | null>(null);

  // Time off form state
  const [blockTitle, setBlockTitle] = useState('Personal Time Off');
  const [blockTime, setBlockTime] = useState('12:00 PM - 05:00 PM');
  const [blockDay, setBlockDay] = useState(selectedDate);

  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dates = [20, 21, 22, 23, 24, 25, 26]; // Weekly view dates config

  const showToast = (message: string) => {
    setActiveToast(message);
    setTimeout(() => setActiveToast(null), 3000);
  };

  const handleOpenDetails = (job: ScheduleItem) => {
    setActiveJobDetails(job);
    setIsDetailsModalOpen(true);
  };

  const handleCreateBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockTitle) return;

    const newBlock: ScheduleItem = {
      id: `bl_${Date.now()}`,
      title: blockTitle,
      customer: 'N/A',
      time: blockTime,
      status: 'blocked',
      location: 'Unavailable',
      dateKey: Number(blockDay)
    };

    setSchedule([...schedule, newBlock]);
    setIsTimeoffModalOpen(false);
    showToast(`🔒 Blocked out calendar for day ${blockDay} (${blockTime})`);
  };

  const handleDeleteBlock = (id: string) => {
    setSchedule(schedule.filter(s => s.id !== id));
    showToast('Removed blocked schedule slot.');
  };

  // Build October 2026 Monthly calendar days (1 to 31)
  // Let's assume Oct 1, 2026 is a Thursday (Index 4)
  const daysInMonth = 31;
  const monthStartOffset = 4; // empty cells at beginning of grid
  const monthCells: (number | null)[] = [
    ...Array(monthStartOffset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1)
  ];

  // Get schedules active on active selected date
  const activeSchedules = schedule.filter(s => s.dateKey === selectedDate);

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
      <header className="bg-white dark:bg-oja-surface-dark border-b border-slate-200/60 dark:border-white/10 sticky top-0 z-40 px-4 sm:px-6 lg:px-8 py-5 space-y-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="p-2 rounded-2xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 transition-colors">
              <ChevronLeft size={20} className="text-slate-900 dark:text-white" />
            </Link>
            <div>
              <h1 className="text-xl font-black text-slate-900 dark:text-white">Active Calendar</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">Track and adjust your upcoming service appointments</p>
            </div>
          </div>
          <button
            onClick={() => {
              setBlockDay(selectedDate);
              setIsTimeoffModalOpen(true);
            }}
            className="text-xs font-bold px-4 py-2.5 bg-oja-teal text-white rounded-xl shadow-sm hover:bg-oja-teal/90 transition-all flex items-center gap-1.5 active:scale-95 animate-in fade-in"
          >
            <Plus size={16} /> Block Time
          </button>
        </div>

        {/* View Option switch */}
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center bg-slate-100 dark:bg-white/5 p-1 rounded-2xl">
            {(['Weekly', 'Monthly'] as const).map(v => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${view === v
                  ? 'bg-white dark:bg-oja-surface-dark text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
              >
                {v} View
              </button>
            ))}
          </div>
        </div>

        {/* Calendar Nav control */}
        <div className="max-w-4xl mx-auto flex items-center justify-between pt-2">
          <h2 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white flex items-center gap-2">
            <Calendar size={18} className="text-oja-teal" /> October 2026
          </h2>
          <div className="flex space-x-1.5">
            <button className="p-2 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 transition-colors text-slate-500 dark:text-slate-400">
              <ChevronLeft size={16} />
            </button>
            <button className="p-2 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 transition-colors text-slate-500 dark:text-slate-400">
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Calendar Areas */}
      <div className="max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">

        {/* WEEK VIEW GRID */}
        {view === 'Weekly' && (
          <div className="bg-white dark:bg-oja-surface-dark rounded-3xl p-6 shadow-sm border border-slate-200/60 dark:border-white/10">
            <div className="grid grid-cols-7 gap-2">
              {dates.map((date, i) => {
                const isActive = date === selectedDate;
                const hasJobs = schedule.some(s => s.dateKey === date && s.status !== 'blocked');
                const isBlocked = schedule.some(s => s.dateKey === date && s.status === 'blocked');

                return (
                  <button
                    key={date}
                    onClick={() => setSelectedDate(date)}
                    className={`flex flex-col items-center p-3 rounded-2xl transition-all cursor-pointer ${isActive
                      ? 'bg-oja-teal text-white shadow-md scale-105'
                      : 'bg-slate-50 dark:bg-oja-bg-dark hover:bg-slate-100 dark:hover:bg-white/5 text-slate-600 dark:text-slate-300'
                      }`}
                  >
                    <span className="text-[10px] font-extrabold uppercase mb-1 tracking-wider opacity-85">{days[i]}</span>
                    <span className="text-sm font-black">{date}</span>

                    {/* Activity indicator dots */}
                    <div className="flex gap-1 mt-1.5 h-1">
                      {hasJobs && (
                        <div className={`w-1 h-1 rounded-full ${isActive ? 'bg-white' : 'bg-oja-teal'}`} />
                      )}
                      {isBlocked && (
                        <div className={`w-1 h-1 rounded-full ${isActive ? 'bg-orange-200' : 'bg-orange-500'}`} />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* MONTH VIEW GRID */}
        {view === 'Monthly' && (
          <div className="bg-white dark:bg-oja-surface-dark rounded-3xl p-6 shadow-sm border border-slate-200/60 dark:border-white/10">
            {/* Days label header */}
            <div className="grid grid-cols-7 text-center text-[10px] font-extrabold uppercase text-slate-400 tracking-wider mb-3">
              {days.map(d => <span key={d}>{d}</span>)}
            </div>

            {/* Days grid layout */}
            <div className="grid grid-cols-7 gap-1.5">
              {monthCells.map((day, idx) => {
                if (day === null) {
                  return <div key={`empty-${idx}`} className="h-10 opacity-0" />;
                }
                const isActive = day === selectedDate;
                const hasJobs = schedule.some(s => s.dateKey === day && s.status !== 'blocked');
                const isBlocked = schedule.some(s => s.dateKey === day && s.status === 'blocked');

                return (
                  <button
                    key={`day-${day}`}
                    onClick={() => setSelectedDate(day)}
                    className={`h-11 flex flex-col items-center justify-center rounded-xl text-xs font-bold transition-all relative ${isActive
                      ? 'bg-oja-teal text-white shadow-md font-black scale-105'
                      : 'bg-slate-50 dark:bg-oja-bg-dark hover:bg-slate-100 dark:hover:bg-white/5 text-slate-700 dark:text-slate-350'
                      }`}
                  >
                    <span>{day}</span>
                    <div className="absolute bottom-1.5 flex gap-1 h-1">
                      {hasJobs && <div className={`w-1 h-1 rounded-full ${isActive ? 'bg-white' : 'bg-oja-teal'}`} />}
                      {isBlocked && <div className={`w-1 h-1 rounded-full ${isActive ? 'bg-orange-200' : 'bg-orange-500'}`} />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Active Schedule Lists */}
        <div>
          <h3 className="text-xs font-extrabold text-slate-400 mb-4 uppercase tracking-wider px-2">
            Schedule for October {selectedDate}, 2026
          </h3>

          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {activeSchedules.length > 0 ? (
                activeSchedules.map((item) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className={`rounded-3xl p-5 border-l-4 shadow-sm relative overflow-hidden bg-white dark:bg-oja-surface-dark border border-slate-200/60 dark:border-white/10 ${item.status === 'confirmed'
                      ? 'border-l-oja-teal dark:border-l-oja-seafoam'
                      : item.status === 'pending'
                        ? 'border-l-oja-orange'
                        : 'border-l-slate-400 dark:border-l-slate-600 bg-slate-50/50 dark:bg-oja-bg-dark/10'
                      }`}
                  >
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        {item.status === 'blocked' ? (
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                            <span className="w-2.5 h-2.5 rounded-full bg-slate-400 animate-pulse" />
                            Blocked Schedule Block
                          </div>
                        ) : (
                          <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-md inline-block ${item.status === 'confirmed'
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400'
                            : 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-500'
                            }`}>
                            {item.status}
                          </span>
                        )}
                        <h4 className="font-extrabold text-slate-900 dark:text-white text-base mt-1.5 leading-tight">{item.title}</h4>
                      </div>

                      {item.status !== 'blocked' && (
                        <span className="text-sm font-black text-oja-teal dark:text-oja-seafoam bg-oja-teal/10 px-3 py-1 rounded-full shrink-0">
                          ${item.payout} Est.
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 text-xs font-medium text-slate-650 dark:text-slate-350">
                      <div className="flex items-center gap-2">
                        <Clock size={14} className="text-slate-400" />
                        <span>{item.time}</span>
                      </div>
                      {item.status !== 'blocked' ? (
                        <div className="flex items-center gap-2">
                          <MapPin size={14} className="text-slate-400 truncate" />
                          <span className="truncate">{item.location}</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <AlertCircle size={14} className="text-slate-400" />
                          <span>Not bookable by customers</span>
                        </div>
                      )}
                    </div>

                    {/* Action buttons */}
                    <div className="flex gap-2.5 mt-5 pt-4 border-t border-slate-100 dark:border-white/5">
                      {item.status !== 'blocked' ? (
                        <>
                          <button
                            onClick={() => handleOpenDetails(item)}
                            className="text-xs font-bold text-oja-teal dark:text-oja-seafoam bg-oja-teal/10 dark:bg-oja-seafoam/10 px-4 py-2 rounded-xl hover:bg-oja-teal/20 transition-colors"
                          >
                            View Appointment Details
                          </button>
                          <Link
                            href="/messages"
                            className="text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-white/5 px-4 py-2 rounded-xl hover:bg-slate-200 dark:hover:bg-white/10 transition-colors"
                          >
                            Message Client
                          </Link>
                        </>
                      ) : (
                        <button
                          onClick={() => handleDeleteBlock(item.id)}
                          className="text-xs font-bold text-rose-600 dark:text-rose-455 bg-rose-50 dark:bg-rose-950/30 px-4 py-2 rounded-xl hover:bg-rose-100 transition-colors"
                        >
                          Cancel Unavailability
                        </button>
                      )}
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="bg-white dark:bg-oja-surface-dark rounded-3xl p-10 text-center border border-slate-200/60 dark:border-white/10 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  🎉 No scheduled sessions or time-off slots set for today.
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>

      </div>

      {/* Block Time Off Modal */}
      <AnimatePresence>
        {isTimeoffModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsTimeoffModalOpen(false)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            />

            {/* Modal Content */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white dark:bg-oja-surface-dark border border-slate-200 dark:border-white/10 max-w-md w-full rounded-3xl shadow-2xl relative z-10 overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 dark:border-white/5 flex items-center justify-between">
                <h3 className="font-extrabold text-slate-900 dark:text-white text-base">Schedule Unavailability</h3>
                <button
                  onClick={() => setIsTimeoffModalOpen(false)}
                  className="p-2 hover:bg-slate-100 dark:hover:bg-white/5 rounded-xl text-slate-400"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleCreateBlock} className="p-6 space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Block Title / Reason</label>
                  <input
                    type="text"
                    required
                    value={blockTitle}
                    onChange={(e) => setBlockTitle(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-oja-bg-dark border border-slate-200 dark:border-white/10 rounded-2xl px-4 py-3 text-xs font-medium dark:text-white outline-none focus:ring-2 focus:ring-oja-teal"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Day of October</label>
                    <select
                      value={blockDay}
                      onChange={(e) => setBlockDay(Number(e.target.value))}
                      className="w-full bg-slate-50 dark:bg-oja-bg-dark border border-slate-200 dark:border-white/10 rounded-2xl px-3 py-3 text-xs font-bold text-slate-705 dark:text-slate-295 outline-none focus:ring-2 focus:ring-oja-teal"
                    >
                      {Array.from({ length: 31 }, (_, i) => i + 1).map(d => (
                        <option key={d} value={d}>Oct {d}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Hours Window</label>
                    <input
                      type="text"
                      required
                      value={blockTime}
                      onChange={(e) => setBlockTime(e.target.value)}
                      placeholder="e.g. 12:00 PM - 05:00 PM"
                      className="w-full bg-slate-50 dark:bg-oja-bg-dark border border-slate-200 dark:border-white/10 rounded-2xl px-4 py-3 text-xs font-medium dark:text-white outline-none focus:ring-2 focus:ring-oja-teal"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-3">
                  <button
                    type="submit"
                    className="flex-1 bg-oja-teal text-white py-3 rounded-2xl font-bold text-xs shadow-md hover:bg-oja-teal/90 active:scale-95 transition-transform"
                  >
                    Lock Time-Off block
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsTimeoffModalOpen(false)}
                    className="px-5 bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 py-3 rounded-2xl font-bold text-xs"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Appointment Detail Dialog */}
      <AnimatePresence>
        {isDetailsModalOpen && activeJobDetails && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDetailsModalOpen(false)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            />

            {/* Content modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white dark:bg-oja-surface-dark border border-slate-200 dark:border-white/10 max-w-lg w-full rounded-2xl shadow-2xl relative z-10 overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 dark:border-white/5 flex items-center justify-between bg-slate-50 dark:bg-oja-bg-dark/20Header">
                <div>
                  <span className="text-[10px] font-black uppercase text-oja-teal bg-oja-teal/10 px-2 py-0.5 rounded">
                    Appointment Details
                  </span>
                  <h3 className="font-extrabold text-slate-900 dark:text-white text-lg mt-1">{activeJobDetails.title}</h3>
                </div>
                <button
                  onClick={() => setIsDetailsModalOpen(false)}
                  className="p-2 hover:bg-slate-200 dark:hover:bg-white/10 rounded-xl text-slate-400"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="p-6 space-y-4 text-xs font-semibold text-slate-800 dark:text-slate-200">
                <div className="flex justify-between items-center bg-slate-55 dark:bg-oja-bg-dark/40 p-4 rounded-xl">
                  <div>
                    <p className="text-slate-400 font-bold block text-[10px] uppercase">Client</p>
                    <p className="text-sm font-extrabold mt-0.5">{activeJobDetails.customer}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-slate-400 font-bold block text-[10px] uppercase">Estimated Payout</p>
                    <p className="text-base font-black mt-0.5 text-emerald-600 dark:text-emerald-400">${activeJobDetails.payout}.00</p>
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  <div>
                    <label className="text-[10px] text-slate-400 uppercase font-bold">Appointment Time</label>
                    <div className="flex items-center gap-2 mt-1">
                      <Clock size={16} className="text-oja-teal" />
                      <span>Oct {activeJobDetails.dateKey}, 2026 ({activeJobDetails.time})</span>
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-400 uppercase font-bold">Service Location</label>
                    <div className="flex items-center gap-2 mt-1">
                      <MapPin size={16} className="text-oja-orange shrink-0" />
                      <span>{activeJobDetails.location}</span>
                    </div>
                  </div>

                  {activeJobDetails.description && (
                    <div className="bg-slate-50 dark:bg-oja-bg-dark/30 p-3.5 rounded-xl border border-slate-100 dark:border-white/5">
                      <label className="text-[10px] text-slate-400 uppercase font-bold block mb-1">Customer Instructions</label>
                      <p className="font-medium text-slate-650 dark:text-slate-350 leading-relaxed">{activeJobDetails.description}</p>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-white/5 flex gap-2.5">
                  <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1.5 rounded-lg flex items-center gap-1.5 max-w-max">
                    <ShieldCheck size={14} /> Escrow Funds Protected
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
