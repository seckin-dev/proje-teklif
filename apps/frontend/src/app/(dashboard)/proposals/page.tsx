'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Clock, MessageSquare, Paperclip, ChevronRight } from 'lucide-react';
import { api } from '@/lib/api';
import { auth } from '@/lib/auth';
import { Header } from '@/components/layout/header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const statusLabels: Record<string, { label: string; variant: any }> = {
  DRAFT: { label: 'Taslak', variant: 'default' },
  PENDING: { label: 'Bekliyor', variant: 'warning' },
  IN_REVIEW: { label: 'Inceleniyor', variant: 'indigo' },
  APPROVED: { label: 'Onaylandi', variant: 'success' },
  REJECTED: { label: 'Reddedildi', variant: 'danger' },
  REVISION: { label: 'Revizyon', variant: 'warning' },
};

const priorityLabels: Record<string, { label: string; variant: any }> = {
  LOW: { label: 'Dusuk', variant: 'default' },
  MEDIUM: { label: 'Orta', variant: 'indigo' },
  HIGH: { label: 'Yuksek', variant: 'warning' },
  URGENT: { label: 'Acil', variant: 'danger' },
};

export default function ProposalsPage() {
  const [proposals, setProposals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = auth.getToken();
    if (!token) return;
    api.getProposals(token).then((res) => {
      setProposals(res.items || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  return (
    <>
      <Header title="Teklifler" showNew />
      <main className="px-4 py-4 max-w-5xl mx-auto">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin h-8 w-8 border-2 border-[var(--color-primary)] border-t-transparent rounded-full" />
          </div>
        ) : proposals.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-[var(--color-text-muted)]">Henuz teklif yok</p>
            <Link
              href="/proposals/new"
              className="inline-block mt-4 text-[var(--color-primary)] font-medium text-sm"
            >
              Ilk teklifinizi olusturun
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {proposals.map((p) => (
              <Link key={p.id} href={`/proposals/${p.id}`}>
                <Card className="active:scale-[0.98] transition-transform">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-[var(--color-text)] truncate">{p.title}</h3>
                      <p className="text-sm text-[var(--color-text-muted)] line-clamp-2 mt-1">
                        {p.description}
                      </p>
                      <div className="flex items-center gap-2 mt-3 flex-wrap">
                        <Badge variant={statusLabels[p.status]?.variant}>
                          {statusLabels[p.status]?.label}
                        </Badge>
                        <Badge variant={priorityLabels[p.priority]?.variant}>
                          {priorityLabels[p.priority]?.label}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 mt-2 text-xs text-[var(--color-text-muted)]">
                        <span className="flex items-center gap-1">
                          <Clock size={12} />
                          {new Date(p.updatedAt).toLocaleDateString('tr-TR')}
                        </span>
                        <span className="flex items-center gap-1">
                          <MessageSquare size={12} />
                          {p._count?.comments || 0}
                        </span>
                        <span className="flex items-center gap-1">
                          <Paperclip size={12} />
                          {p._count?.attachments || 0}
                        </span>
                      </div>
                    </div>
                    <ChevronRight size={20} className="text-[var(--color-text-muted)] mt-1 shrink-0" />
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
