"use client";

import { useState } from 'react';
import { ChevronLeft, Plus, Image as ImageIcon, Trash2, Sparkles, Check, X, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';

interface Project {
  id: string;
  title: string;
  category: string;
  description: string;
  image: string;
  date: string;
}

const initialProjects: Project[] = [
  {
    id: 'pr_1',
    title: 'Emergency Main Shutoff Valve Replacement',
    category: 'Plumbing',
    description: 'Replaced a rusted gate valve with a modern premium brass ball valve in a residential basement. Included emergency pipe soldering and leak checks.',
    image: 'https://picsum.photos/seed/leakrepair/400/300',
    date: 'Oct 15, 2026'
  },
  {
    id: 'pr_2',
    title: 'Smart Home Electric Panel Upgrade',
    category: 'Electrical',
    description: 'Upgraded a legacy subpanel to an integrated smart home energy monitor. Cleaned up cable paths and labeled all circuits.',
    image: 'https://picsum.photos/seed/panel/400/300',
    date: 'Oct 08, 2026'
  },
  {
    id: 'pr_3',
    title: 'Bathroom Vanity & Faucet Install',
    category: 'Plumbing',
    description: 'Installed a custom double vanity cabinet, connected hot/cold water supply lines and drain traps. Finished with waterproof silicone sealing.',
    image: 'https://picsum.photos/seed/bathroom/400/300',
    date: 'Sep 29, 2026'
  }
];

export default function PortfolioPage() {
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeToast, setActiveToast] = useState<string | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Electrical');
  const [description, setDescription] = useState('');
  const [imageSeed, setImageSeed] = useState('project');

  const showToast = (message: string) => {
    setActiveToast(message);
    setTimeout(() => setActiveToast(null), 3000);
  };

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) return;

    const newProject: Project = {
      id: `pr_${Date.now()}`,
      title,
      category,
      description,
      image: `https://picsum.photos/seed/${imageSeed || 'work'}_${Date.now()}/400/300`,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    };

    setProjects([newProject, ...projects]);
    setIsModalOpen(false);
    setTitle('');
    setDescription('');
    setImageSeed('project');
    showToast('🎉 Project successfully added to your public portfolio!');
  };

  const handleDelete = (id: string, name: string) => {
    setProjects(projects.filter(p => p.id !== id));
    showToast(`Deleted "${name}" from portfolio.`);
  };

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
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/profile" className="p-2 rounded-2xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 transition-colors">
              <ChevronLeft size={20} className="text-slate-900 dark:text-white" />
            </Link>
            <div>
              <h1 className="text-xl font-black text-slate-900 dark:text-white">Showcase Portfolio</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">Manage high-fidelity photos and logs of your completed jobs</p>
            </div>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="text-xs font-bold px-4 py-2.5 bg-oja-teal text-white rounded-xl shadow-sm hover:bg-oja-teal/90 transition-all flex items-center gap-1.5 active:scale-95"
          >
            <Plus size={16} /> Add Project
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {projects.length === 0 ? (
          <div className="bg-white dark:bg-oja-surface-dark rounded-3xl p-10 flex flex-col items-center justify-center text-center shadow-sm border border-slate-200/60 dark:border-white/10 border-dashed">
            <div className="w-16 h-16 bg-oja-teal/10 dark:bg-oja-seafoam/10 rounded-full flex items-center justify-center mb-4 text-oja-teal dark:text-oja-seafoam">
              <ImageIcon size={32} />
            </div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white mb-2">Showcase Your Expert Work</h2>
            <p className="text-slate-500 dark:text-slate-400 text-xs mb-6 max-w-sm">
              Upload photos of your completed cleanings, plumbing installations, or rewiring projects to build unmatched credibility on Oja.
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-oja-teal text-white px-6 py-3 rounded-2xl font-bold text-xs shadow-md flex items-center transition-all active:scale-95 hover:bg-oja-teal/90"
            >
              <Plus size={18} className="mr-1.5" />
              Upload First Project
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {projects.map((project) => (
                <motion.div
                  key={project.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="bg-white dark:bg-oja-surface-dark rounded-3xl overflow-hidden shadow-sm border border-slate-200/60 dark:border-white/10 hover:shadow-md transition-shadow relative flex flex-col justify-between"
                >
                  <div>
                    {/* Project Image */}
                    <div className="relative h-48 w-full bg-slate-100 dark:bg-oja-bg-dark/40 overflow-hidden">
                      <Image
                        src={project.image}
                        alt={project.title}
                        fill
                        className="object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <span className="absolute top-3 left-3 bg-white/95 dark:bg-slate-900/90 backdrop-blur-md text-[10px] font-black uppercase tracking-wider text-oja-teal dark:text-oja-seafoam px-2.5 py-1 rounded-lg shadow-sm">
                        {project.category}
                      </span>
                    </div>

                    {/* Project Info */}
                    <div className="p-5 space-y-2">
                      <span className="text-[10px] text-slate-400 font-bold block">{project.date}</span>
                      <h3 className="font-extrabold text-slate-900 dark:text-white text-base leading-snug">{project.title}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-3">{project.description}</p>
                    </div>
                  </div>

                  {/* Actions footer */}
                  <div className="px-5 pb-5 pt-3 flex items-center justify-between border-t border-slate-100 dark:border-white/5">
                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-md flex items-center gap-1">
                      <ShieldCheck size={12} /> Verified Showcase
                    </span>
                    <button
                      onClick={() => handleDelete(project.id, project.title)}
                      className="p-2 bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 rounded-xl hover:bg-rose-100 transition-colors"
                      aria-label="Delete project"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Add Project Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            />

            {/* Modal Body */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white dark:bg-oja-surface-dark border border-slate-200 dark:border-white/10 max-w-lg w-full rounded-3xl shadow-2xl relative z-10 overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 dark:border-white/5 flex items-center justify-between">
                <h3 className="font-extrabold text-slate-900 dark:text-white text-base">Add Showcase Project</h3>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 hover:bg-slate-100 dark:hover:bg-white/5 rounded-xl text-slate-400"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleAddProject} className="p-6 space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Project Title</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Copper pipe overhaul under kitchen sink"
                    className="w-full bg-slate-50 dark:bg-oja-bg-dark border border-slate-200 dark:border-white/10 rounded-2xl px-4 py-3 text-xs font-medium dark:text-white outline-none focus:ring-2 focus:ring-oja-teal"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Skill Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-oja-bg-dark border border-slate-200 dark:border-white/10 rounded-2xl px-3 py-3 text-xs font-bold text-slate-700 dark:text-slate-300 outline-none focus:ring-2 focus:ring-oja-teal"
                    >
                      <option value="Electrical">Electrical</option>
                      <option value="Plumbing">Plumbing</option>
                      <option value="Cleaning">Cleaning</option>
                      <option value="General Handyman">General</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Image Theme</label>
                    <select
                      value={imageSeed}
                      onChange={(e) => setImageSeed(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-oja-bg-dark border border-slate-200 dark:border-white/10 rounded-2xl px-3 py-3 text-xs font-bold text-slate-700 dark:text-slate-300 outline-none focus:ring-2 focus:ring-oja-teal"
                    >
                      <option value="kitchen">Kitchen Fix</option>
                      <option value="wiring">Wiring & Panel</option>
                      <option value="bathroom">Vanity & Sink</option>
                      <option value="tools">Handyman Tools</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Project Description</label>
                  <textarea
                    required
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Provide a short breakdown of the work you performed, materials used, and end results."
                    className="w-full bg-slate-50 dark:bg-oja-bg-dark border border-slate-200 dark:border-white/10 rounded-2xl p-4 text-xs font-medium dark:text-white outline-none focus:ring-2 focus:ring-oja-teal resize-none"
                  />
                </div>

                <div className="flex gap-3 pt-3">
                  <button
                    type="submit"
                    className="flex-1 bg-oja-teal text-white py-3 rounded-2xl font-bold text-xs shadow-md hover:bg-oja-teal/90 active:scale-95 transition-transform"
                  >
                    Publish Showcase Item
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-5 bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 py-3 rounded-2xl font-bold text-xs active:scale-95 transition-transform"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
