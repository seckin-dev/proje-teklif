'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FileText, Columns3, Bell, User, Percent } from 'lucide-react';
import { cn } from '@/lib/cn';

const navItems = [
  { href: '/iskonto', label: 'Iskonto', icon: Percent },
  { href: '/proposals', label: 'Teklifler', icon: FileText },
  { href: '/kanban', label: 'Kanban', icon: Columns3 },
  { href: '/notifications', label: 'Bildirimler', icon: Bell },
  { href: '/profile', label: 'Profil', icon: User },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav
      className={cn(
        'fixed bottom-0 left-0 right-0 z-50',
        'bg-[var(--color-surface)]/95 backdrop-blur-lg',
        'border-t border-[var(--color-border)]',
        'pb-[var(--spacing-safe-bottom)]',
      )}
    >
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex flex-col items-center justify-center gap-0.5 px-3 py-2 rounded-xl',
                'transition-colors touch-manipulation min-w-[64px]',
                active
                  ? 'text-[var(--color-primary)]'
                  : 'text-[var(--color-text-muted)]',
              )}
            >
              <Icon size={22} strokeWidth={active ? 2.5 : 1.8} />
              <span className="text-[10px] font-medium">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
