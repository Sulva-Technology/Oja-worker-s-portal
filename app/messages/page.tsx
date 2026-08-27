"use client";

import { useState } from 'react';
import { Search, MoreVertical, Edit } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

const mockMessages = [
  {
    id: 'm1',
    name: 'Sarah Jenkins',
    avatar: 'https://picsum.photos/seed/sarah/100/100',
    lastMessage: 'Great, see you tomorrow at 9 AM!',
    time: '2m ago',
    unread: 1,
    booking: 'Deep Cleaning'
  },
  {
    id: 'm2',
    name: 'Marcus Cole',
    avatar: 'https://picsum.photos/seed/marcus/100/100',
    lastMessage: 'Can you bring extra pipes just in case?',
    time: '1h ago',
    unread: 2,
    booking: 'Plumbing Fix'
  },
  {
    id: 'm3',
    name: 'Elena Rodriguez',
    avatar: 'https://picsum.photos/seed/elena/100/100',
    lastMessage: 'Thanks for the excellent work today.',
    time: 'Yesterday',
    unread: 0,
    booking: 'Furniture Assembly'
  },
  {
    id: 'm4',
    name: 'Support Team',
    avatar: 'https://picsum.photos/seed/support/100/100',
    lastMessage: 'Your payout has been processed successfully.',
    time: 'Oct 22',
    unread: 0,
    booking: 'Oja System'
  }
];

export default function MessagesPage() {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredChats = mockMessages.filter(chat =>
    chat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    chat.lastMessage.toLowerCase().includes(searchQuery.toLowerCase()) ||
    chat.booking.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-oja-bg-dark pb-32">
      {/* Header */}
      <header className="bg-white dark:bg-oja-surface-dark border-b border-slate-205 dark:border-white/10 sticky top-0 z-40 px-4 sm:px-6 lg:px-8 py-5">
        <div className="max-w-4xl mx-auto flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl font-black text-slate-900 dark:text-white leading-tight">Messages</h1>
            <p className="text-xs text-slate-505 dark:text-slate-400">Direct client chats and automated notifications</p>
          </div>
          <button className="h-9 w-9 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 flex items-center justify-center hover:bg-slate-200 transition-colors">
            <Edit size={16} />
          </button>
        </div>

        <div className="relative max-w-4xl mx-auto">
          <input
            type="text"
            placeholder="Search messages, names or bookings..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 dark:bg-oja-bg-dark border border-slate-200 dark:border-white/10 rounded-2xl pl-10 pr-4 py-3 text-xs font-semibold outline-none focus:ring-2 focus:ring-oja-teal dark:text-white placeholder:text-slate-400 transition-all shadow-inner"
          />
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        </div>
      </header>

      {/* Message List */}
      <div className="max-w-4xl mx-auto w-full bg-white dark:bg-oja-surface-dark/40 shadow-sm border border-slate-200/50 dark:border-white/10 rounded-3xl overflow-hidden divide-y divide-slate-100 dark:divide-white/5 mt-6">
        {filteredChats.length > 0 ? (
          filteredChats.map((chat) => (
            <Link href={`/messages/${chat.id}`} key={chat.id} className="flex items-start p-4 hover:bg-slate-50/50 dark:hover:bg-white/5 active:bg-slate-100 dark:active:bg-white/10 transition-colors relative">
              <div className="relative mr-4 flex-shrink-0">
                <Image
                  src={chat.avatar}
                  alt={chat.name}
                  width={52}
                  height={52}
                  className="rounded-full bg-slate-200"
                  referrerPolicy="no-referrer"
                />
                {chat.id === 'm4' && (
                  <div className="absolute -bottom-1 -right-1 bg-oja-teal rounded-full p-1 border-2 border-white dark:border-oja-surface-dark">
                    <Image src="https://picsum.photos/seed/ojalogo/20/20" alt="oja" width={10} height={10} className="rounded-full opacity-50" unoptimized />
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0 pr-2">
                <div className="flex justify-between items-baseline mb-1">
                  <h3 className={`font-extrabold text-sm truncate ${chat.unread > 0 ? 'text-slate-950 dark:text-white' : 'text-slate-700 dark:text-slate-200'}`}>
                    {chat.name}
                  </h3>
                  <span className={`text-[10px] uppercase font-bold whitespace-nowrap ml-2 ${chat.unread > 0 ? 'text-oja-teal dark:text-oja-seafoam' : 'text-slate-405'}`}>
                    {chat.time}
                  </span>
                </div>

                <div className="flex items-center space-x-2 mt-1">
                  <span className="text-[9px] uppercase tracking-wider bg-slate-100 dark:bg-white/10 text-slate-550 dark:text-slate-350 px-2 py-0.5 rounded font-black whitespace-nowrap">
                    {chat.booking}
                  </span>
                </div>

                <p className={`text-xs mt-2 truncate ${chat.unread > 0 ? 'text-slate-900 dark:text-white font-black' : 'text-slate-500 dark:text-slate-400'}`}>
                  {chat.lastMessage}
                </p>
              </div>

              {chat.unread > 0 && (
                <div className="flex-shrink-0 self-center ml-2 flex h-5 w-5 items-center justify-center rounded-full bg-oja-orange text-[9px] font-black text-white shadow-md animate-bounce">
                  {chat.unread}
                </div>
              )}
            </Link>
          ))
        ) : (
          <div className="p-12 text-center text-xs text-slate-500 dark:text-slate-400 font-semibold">
            No message channels match &ldquo;{searchQuery}&rdquo;
          </div>
        )}
      </div>
    </div>
  );
}
