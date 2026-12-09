"use client";

import Link from 'next/link';
import { Home, Briefcase, Calendar, MessageSquare, User } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { useConversations, useWorkerBookings } from '@/lib/hooks';

const HIDDEN_PATHS = ['/onboarding', '/reset-password', '/offline'];

export function BottomNav() {
  const pathname = usePathname();
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  const isPublicPath = HIDDEN_PATHS.some((p) => pathname?.startsWith(p));
  const { data: bookings } = useWorkerBookings();
  const { data: conversations } = useConversations();
  const pendingRequests = bookings?.filter((b) => b.status === 'pending').length ?? 0;
  const unreadMessages = conversations?.reduce((n, c) => n + c.unread, 0) ?? 0;

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > lastScrollY && currentScrollY > 50) {
        setIsVisible(false);
      } else {
        setIsVisible(true);
      }
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  if (isPublicPath) return null;

  const navItems: { name: string; href: string; icon: typeof Home; id: string; badge?: number }[] = [
    { name: 'Home', href: '/', icon: Home, id: "tour-worker-home" },
    { name: 'Jobs', href: '/jobs', icon: Briefcase, id: "tour-worker-jobs", badge: pendingRequests },
    { name: 'Calendar', href: '/calendar', icon: Calendar, id: "tour-worker-calendar" },
    { name: 'Messages', href: '/messages', icon: MessageSquare, id: "tour-worker-messages", badge: unreadMessages },
    { name: 'Profile', href: '/profile', icon: User, id: "tour-worker-profile" },
  ];

  return (
    <motion.nav
      aria-label="Main"
      initial={{ y: 0 }}
      animate={{ y: isVisible ? 0 : 100 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="fixed bottom-0 left-0 right-0 z-50 px-4 pb-safe pt-2 pointer-events-none"
    >
      <div className="max-w-md mx-auto bg-white/80 dark:bg-oja-surface-dark/80 backdrop-blur-xl border border-slate-200/50 dark:border-white/10 rounded-full shadow-lg pointer-events-auto flex justify-between items-center px-2 py-2 mb-4">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (pathname?.startsWith(item.href) && item.href !== '/');
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={item.href}
              id={item.id}
              aria-label={item.name}
              aria-current={isActive ? 'page' : undefined}
              className="relative flex flex-col items-center justify-center w-14 h-12 outline-none"
            >
              <motion.div
                whileTap={{ scale: 0.85 }}
                className={`relative flex items-center justify-center w-full h-full rounded-full transition-colors ${isActive ? 'text-oja-teal dark:text-oja-seafoam bg-oja-teal/10 dark:bg-oja-teal/20' : 'text-slate-500 dark:text-slate-400 hover:text-oja-teal dark:hover:text-oja-seafoam'
                  }`}
              >
                <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                {(item.badge ?? 0) > 0 && (
                  <span className="absolute top-1 right-2 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-oja-orange text-[9px] font-bold text-white ring-2 ring-white dark:ring-oja-surface-dark">
                    {(item.badge ?? 0) > 99 ? '99+' : item.badge}
                  </span>
                )}
              </motion.div>
            </Link>
          );
        })}
      </div>
    </motion.nav>
  );
}

