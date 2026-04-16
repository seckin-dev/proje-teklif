'use client';

import { useState, useEffect } from 'react';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';
import { api } from '@/lib/api';
import { auth } from '@/lib/auth';
import { Header } from '@/components/layout/header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const columns = [
  { id: 'DRAFT', label: 'Taslak', variant: 'default' as const },
  { id: 'PENDING', label: 'Bekliyor', variant: 'warning' as const },
  { id: 'IN_REVIEW', label: 'Inceleniyor', variant: 'indigo' as const },
  { id: 'APPROVED', label: 'Onaylandi', variant: 'success' as const },
  { id: 'REJECTED', label: 'Reddedildi', variant: 'danger' as const },
];

function SortableCard({ proposal }: { proposal: any }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: proposal.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style}>
      <Card className="flex items-center gap-2 p-3 touch-manipulation">
        <button {...attributes} {...listeners} className="p-1 shrink-0 cursor-grab active:cursor-grabbing">
          <GripVertical size={16} className="text-[var(--color-text-muted)]" />
        </button>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">{proposal.title}</p>
          <p className="text-xs text-[var(--color-text-muted)] truncate">{proposal.description}</p>
        </div>
      </Card>
    </div>
  );
}

export default function KanbanPage() {
  const [proposals, setProposals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } }),
  );

  useEffect(() => {
    const token = auth.getToken();
    if (!token) return;
    api.getProposals(token, 'limit=100').then((res) => {
      setProposals(res.items || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const token = auth.getToken();
    if (!token) return;

    const items = proposals.map((p, i) => ({ id: p.id, order: i }));
    await api.reorderProposals(token, items).catch(() => {});
  };

  if (loading) {
    return (
      <>
        <Header title="Kanban" showNew />
        <div className="flex justify-center py-20">
          <div className="animate-spin h-8 w-8 border-2 border-[var(--color-primary)] border-t-transparent rounded-full" />
        </div>
      </>
    );
  }

  return (
    <>
      <Header title="Kanban" showNew />
      <main className="px-4 py-4">
        {/* Mobile: vertical stacked columns, Fold unfolded: horizontal scroll */}
        <div className="flex flex-col gap-6 fold-half:flex-row fold-half:overflow-x-auto fold-half:gap-4 fold-half:pb-4">
          {columns.map((col) => {
            const colProposals = proposals.filter((p) => p.status === col.id);
            return (
              <div key={col.id} className="fold-half:min-w-[280px] fold-half:w-[300px]">
                <div className="flex items-center gap-2 mb-3">
                  <Badge variant={col.variant}>{col.label}</Badge>
                  <span className="text-xs text-[var(--color-text-muted)]">{colProposals.length}</span>
                </div>
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                  <SortableContext items={colProposals.map((p) => p.id)} strategy={verticalListSortingStrategy}>
                    <div className="space-y-2">
                      {colProposals.map((p) => (
                        <SortableCard key={p.id} proposal={p} />
                      ))}
                      {colProposals.length === 0 && (
                        <div className="text-center py-8 text-xs text-[var(--color-text-muted)] border border-dashed border-[var(--color-border)] rounded-xl">
                          Bos
                        </div>
                      )}
                    </div>
                  </SortableContext>
                </DndContext>
              </div>
            );
          })}
        </div>
      </main>
    </>
  );
}
