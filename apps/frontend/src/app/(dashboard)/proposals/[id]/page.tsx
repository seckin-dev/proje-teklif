'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Trash2, Send } from 'lucide-react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { auth } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';

const statusLabels: Record<string, { label: string; variant: any }> = {
  DRAFT: { label: 'Taslak', variant: 'default' },
  PENDING: { label: 'Bekliyor', variant: 'warning' },
  IN_REVIEW: { label: 'Inceleniyor', variant: 'indigo' },
  APPROVED: { label: 'Onaylandi', variant: 'success' },
  REJECTED: { label: 'Reddedildi', variant: 'danger' },
  REVISION: { label: 'Revizyon', variant: 'warning' },
};

export default function ProposalDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [proposal, setProposal] = useState<any>(null);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = auth.getToken();
    if (!token || !id) return;
    api.getProposal(token, id).then(setProposal).finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    const token = auth.getToken();
    if (!token || !id) return;
    await api.deleteProposal(token, id);
    router.push('/proposals');
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = auth.getToken();
    if (!token || !id || !comment.trim()) return;
    const newComment = await api.addComment(token, id, comment);
    setProposal((prev: any) => ({
      ...prev,
      comments: [newComment, ...prev.comments],
    }));
    setComment('');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-dvh">
        <div className="animate-spin h-8 w-8 border-2 border-[var(--color-primary)] border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!proposal) {
    return (
      <div className="flex flex-col items-center justify-center min-h-dvh px-6">
        <p className="text-[var(--color-text-muted)]">Teklif bulunamadi</p>
        <Link href="/proposals" className="text-[var(--color-primary)] mt-2 text-sm">
          Geri don
        </Link>
      </div>
    );
  }

  return (
    <>
      <header className="sticky top-0 z-40 bg-[var(--color-surface)]/95 backdrop-blur-lg border-b border-[var(--color-border)]">
        <div className="flex items-center justify-between h-14 px-4 max-w-5xl mx-auto">
          <div className="flex items-center gap-3">
            <Link href="/proposals" className="p-2 -ml-2 touch-manipulation">
              <ArrowLeft size={20} />
            </Link>
            <h1 className="text-lg font-bold truncate max-w-[200px] sm:max-w-none">
              {proposal.title}
            </h1>
          </div>
          <Button variant="danger" size="sm" onClick={handleDelete}>
            <Trash2 size={16} />
          </Button>
        </div>
      </header>

      <main className="px-4 py-6 max-w-2xl mx-auto space-y-6">
        <div className="flex flex-wrap gap-2">
          <Badge variant={statusLabels[proposal.status]?.variant}>
            {statusLabels[proposal.status]?.label}
          </Badge>
          {proposal.budget && (
            <Badge variant="indigo">{Number(proposal.budget).toLocaleString('tr-TR')} TL</Badge>
          )}
          {proposal.deadline && (
            <Badge variant="warning">
              {new Date(proposal.deadline).toLocaleDateString('tr-TR')}
            </Badge>
          )}
        </div>

        <div>
          <h2 className="text-sm font-medium text-[var(--color-text-muted)] mb-2">Aciklama</h2>
          <p className="text-[var(--color-text)]">{proposal.description}</p>
        </div>

        <div>
          <h2 className="text-sm font-medium text-[var(--color-text-muted)] mb-2">Icerik</h2>
          <div
            className="prose prose-sm max-w-none text-[var(--color-text)]"
            dangerouslySetInnerHTML={{ __html: proposal.content }}
          />
        </div>

        {/* Comments */}
        <div>
          <h2 className="text-sm font-medium text-[var(--color-text-muted)] mb-3">
            Yorumlar ({proposal.comments?.length || 0})
          </h2>

          <form onSubmit={handleComment} className="flex gap-2 mb-4">
            <input
              className="flex-1 h-11 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-sm outline-none focus:border-[var(--color-primary)]"
              placeholder="Yorum yazin..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            <Button type="submit" size="md">
              <Send size={16} />
            </Button>
          </form>

          <div className="space-y-3">
            {proposal.comments?.map((c: any) => (
              <Card key={c.id} className="p-3">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-medium">{c.author?.name}</span>
                  <span className="text-xs text-[var(--color-text-muted)]">
                    {new Date(c.createdAt).toLocaleDateString('tr-TR')}
                  </span>
                </div>
                <p className="text-sm text-[var(--color-text)]">{c.content}</p>
              </Card>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
