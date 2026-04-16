'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { auth } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function NewProposalPage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [budget, setBudget] = useState('');
  const [deadline, setDeadline] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const token = auth.getToken();
      if (!token) return;
      await api.createProposal(token, {
        title,
        description,
        content: content || '<p></p>',
        priority,
        ...(budget && { budget: parseFloat(budget) }),
        ...(deadline && { deadline }),
      });
      router.push('/proposals');
    } catch (err: any) {
      setError(err.message || 'Teklif olusturulamadi');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-[var(--color-surface)]/95 backdrop-blur-lg border-b border-[var(--color-border)]">
        <div className="flex items-center gap-3 h-14 px-4 max-w-5xl mx-auto">
          <Link href="/proposals" className="p-2 -ml-2 touch-manipulation">
            <ArrowLeft size={20} />
          </Link>
          <h1 className="text-lg font-bold">Yeni Teklif</h1>
        </div>
      </header>

      <main className="px-4 py-6 max-w-2xl mx-auto">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <Input
            id="title"
            label="Baslik"
            placeholder="Teklif basligi"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-[var(--color-text)]">Aciklama</label>
            <textarea
              className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-3 text-sm min-h-[100px] outline-none focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/20 resize-y"
              placeholder="Kisa aciklama"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-[var(--color-text)]">Detayli Icerik</label>
            <textarea
              className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-3 text-sm min-h-[200px] outline-none focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/20 resize-y"
              placeholder="Teklif detaylari (HTML destekli)"
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-[var(--color-text)]">Oncelik</label>
              <select
                className="h-11 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-sm outline-none focus:border-[var(--color-primary)]"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="LOW">Dusuk</option>
                <option value="MEDIUM">Orta</option>
                <option value="HIGH">Yuksek</option>
                <option value="URGENT">Acil</option>
              </select>
            </div>

            <Input
              id="budget"
              label="Butce (TL)"
              type="number"
              placeholder="0.00"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
            />
          </div>

          <Input
            id="deadline"
            label="Son Tarih"
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
          />

          {error && (
            <p className="text-sm text-[var(--color-danger)] text-center">{error}</p>
          )}

          <Button type="submit" loading={loading} className="w-full">
            Teklif Olustur
          </Button>
        </form>
      </main>
    </>
  );
}
