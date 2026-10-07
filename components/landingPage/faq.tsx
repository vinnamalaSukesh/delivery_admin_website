'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';

export default function Faq({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="space-y-3">
      {items.map((it, i) => {
        const isOpen = open === i;
        return (
          <div key={it.q} className={`overflow-hidden rounded-2xl border transition ${isOpen ? 'border-brand-300 bg-white shadow-lg dark:border-brand-700 dark:bg-slate-900' : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/60'}`}>
            <button onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen} className="flex w-full items-center justify-between gap-4 px-4 py-4 text-start md:px-6 md:py-5">
              <span className="text-sm font-bold text-slate-900 dark:text-white md:text-base">{it.q}</span>
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700 transition-transform duration-300 dark:bg-brand-500/20 dark:text-brand-300 ${isOpen ? 'rotate-45' : ''}`}>
                <Plus size={14} />
              </span>
            </button>
            <div className={`grid transition-all duration-300 ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
              <div className="overflow-hidden"><p className="px-4 pb-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400 md:px-6 md:pb-5 md:text-base">{it.a}</p></div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
