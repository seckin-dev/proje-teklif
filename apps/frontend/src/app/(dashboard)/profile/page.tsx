'use client';

import { LogOut, User } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { Header } from '@/components/layout/header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function ProfilePage() {
  const { user, logout } = useAuth();

  return (
    <>
      <Header title="Profil" />
      <main className="px-4 py-6 max-w-sm mx-auto space-y-6">
        <div className="flex flex-col items-center">
          <div className="w-20 h-20 rounded-full bg-[var(--color-primary)]/15 flex items-center justify-center mb-3">
            <User size={32} className="text-[var(--color-primary)]" />
          </div>
          <h2 className="text-lg font-bold">{user?.name || 'Kullanici'}</h2>
          <p className="text-sm text-[var(--color-text-muted)]">{user?.email}</p>
        </div>

        <Card>
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-[var(--color-text-muted)]">Rol</span>
              <span className="font-medium">{user?.role || 'USER'}</span>
            </div>
          </div>
        </Card>

        <Button variant="danger" className="w-full" onClick={logout}>
          <LogOut size={16} className="mr-2" />
          Cikis Yap
        </Button>
      </main>
    </>
  );
}
