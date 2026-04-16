'use client';

import { useState, useEffect } from 'react';
import { Check, CheckCheck } from 'lucide-react';
import { api } from '@/lib/api';
import { auth } from '@/lib/auth';
import { Header } from '@/components/layout/header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = auth.getToken();
    if (!token) return;
    api.getNotifications(token).then((data) => {
      setNotifications(data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const markAsRead = async (id: string) => {
    const token = auth.getToken();
    if (!token) return;
    await api.markAsRead(token, id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
    );
  };

  return (
    <>
      <Header title="Bildirimler" />
      <main className="px-4 py-4 max-w-2xl mx-auto">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin h-8 w-8 border-2 border-[var(--color-primary)] border-t-transparent rounded-full" />
          </div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-[var(--color-text-muted)]">Bildirim yok</p>
          </div>
        ) : (
          <div className="space-y-2">
            {notifications.map((n) => (
              <Card
                key={n.id}
                className={`p-3 ${!n.read ? 'border-l-2 border-l-[var(--color-primary)]' : 'opacity-70'}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{n.title}</p>
                    <p className="text-xs text-[var(--color-text-muted)] mt-0.5">{n.message}</p>
                    <p className="text-xs text-[var(--color-text-muted)] mt-1">
                      {new Date(n.createdAt).toLocaleDateString('tr-TR')}
                    </p>
                  </div>
                  {!n.read && (
                    <Button variant="ghost" size="sm" onClick={() => markAsRead(n.id)}>
                      <Check size={16} />
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
