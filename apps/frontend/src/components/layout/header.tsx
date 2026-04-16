'use client';

import { Plus } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface HeaderProps {
  title: string;
  showNew?: boolean;
}

export function Header({ title, showNew }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-[var(--color-surface)]/95 backdrop-blur-lg border-b border-[var(--color-border)]">
      <div className="flex items-center justify-between h-14 px-4 max-w-5xl mx-auto">
        <h1 className="text-lg font-bold text-[var(--color-text)]">{title}</h1>
        {showNew && (
          <Link href="/proposals/new">
            <Button size="sm" className="gap-1.5">
              <Plus size={16} />
              <span className="hidden sm:inline">Yeni Teklif</span>
            </Button>
          </Link>
        )}
      </div>
    </header>
  );
}
