'use client';

import { useState, useMemo, useCallback } from 'react';
import { Search, ChevronDown, ChevronUp, ArrowUpDown, Filter, X, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import data from './data.json';
import { cn } from '@/lib/cn';

type Product = (typeof data.products)[number];
type Category = 'A' | 'B' | 'C';

const fmt = (n: number | null | undefined) =>
  n != null ? n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-';

const pctChange = (oldVal: number | null | undefined, newVal: number | null | undefined) => {
  if (!oldVal || !newVal) return null;
  return ((newVal - oldVal) / oldVal) * 100;
};

export default function IskontoPage() {
  const [search, setSearch] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedSeries, setSelectedSeries] = useState('');
  const [category, setCategory] = useState<Category>('A');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [showOnlyChanged, setShowOnlyChanged] = useState(false);
  const [sortBy, setSortBy] = useState<'name' | 'change'>('name');

  const filtered = useMemo(() => {
    let items = data.products.filter((p) => {
      if (search) {
        const q = search.toLowerCase();
        const match = p.code.toLowerCase().includes(q) ||
          p.name.toLowerCase().includes(q) ||
          p.series.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (selectedSize && p.size !== selectedSize) return false;
      if (selectedSeries && p.series !== selectedSeries) return false;
      if (showOnlyChanged) {
        if (!p.brutOld || !p.brutNew) return false;
      }
      return true;
    });

    if (sortBy === 'change') {
      items = [...items].sort((a, b) => {
        const oldKey = `net${category}_old` as keyof Product;
        const newKey = `net${category}_new` as keyof Product;
        const changeA = pctChange(a[oldKey] as number, a[newKey] as number) ?? -9999;
        const changeB = pctChange(b[oldKey] as number, b[newKey] as number) ?? -9999;
        return changeB - changeA;
      });
    }

    return items;
  }, [search, selectedSize, selectedSeries, category, showOnlyChanged, sortBy]);

  const toggle = useCallback((code: string) => {
    setExpanded((prev) => (prev === code ? null : code));
  }, []);

  const oldDiscount = data.discounts.old[category];
  const newDiscount = data.discounts.new[category];

  return (
    <>
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[var(--color-surface)]/95 backdrop-blur-lg border-b border-[var(--color-border)]">
        <div className="px-4 py-3 max-w-5xl mx-auto">
          <div className="flex items-center justify-between mb-3">
            <h1 className="text-lg font-bold">Iskonto Karsilastirma</h1>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={cn(
                'flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                showFilters
                  ? 'bg-[var(--color-primary)] text-white'
                  : 'bg-[var(--color-surface-alt)] text-[var(--color-text-muted)]',
              )}
            >
              <Filter size={14} />
              Filtre
            </button>
          </div>

          {/* Search */}
          <div className="relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
            <input
              type="text"
              placeholder="Urun kodu, ad veya seri ara..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-11 pl-10 pr-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-sm outline-none focus:border-[var(--color-primary)] touch-manipulation"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1"
              >
                <X size={16} className="text-[var(--color-text-muted)]" />
              </button>
            )}
          </div>

          {/* Category Toggle */}
          <div className="flex gap-2 mt-3">
            {(['A', 'B', 'C'] as Category[]).map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={cn(
                  'flex-1 py-2 rounded-xl text-sm font-semibold transition-all touch-manipulation',
                  category === cat
                    ? 'bg-[var(--color-primary)] text-white shadow-md'
                    : 'bg-[var(--color-surface-alt)] text-[var(--color-text-muted)]',
                )}
              >
                <span className="block">{cat} Grubu</span>
                <span className="block text-[10px] opacity-75">
                  %{data.discounts.old[cat]} → %{data.discounts.new[cat]}
                </span>
              </button>
            ))}
          </div>

          {/* Filters Panel */}
          {showFilters && (
            <div className="mt-3 p-3 rounded-xl bg-[var(--color-surface-alt)] border border-[var(--color-border)] space-y-3">
              <div>
                <label className="text-xs font-medium text-[var(--color-text-muted)] block mb-1">Ebat</label>
                <select
                  value={selectedSize}
                  onChange={(e) => setSelectedSize(e.target.value)}
                  className="w-full h-10 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm"
                >
                  <option value="">Tum Ebatlar</option>
                  {data.sizes.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-[var(--color-text-muted)] block mb-1">Seri</label>
                <select
                  value={selectedSeries}
                  onChange={(e) => setSelectedSeries(e.target.value)}
                  className="w-full h-10 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm"
                >
                  <option value="">Tum Seriler</option>
                  {data.series.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={showOnlyChanged}
                    onChange={(e) => setShowOnlyChanged(e.target.checked)}
                    className="w-4 h-4 rounded"
                  />
                  Sadece her iki listede olanlar
                </label>
                <button
                  onClick={() => setSortBy(sortBy === 'name' ? 'change' : 'name')}
                  className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs bg-[var(--color-surface)] border border-[var(--color-border)]"
                >
                  <ArrowUpDown size={12} />
                  {sortBy === 'name' ? 'Fark sirala' : 'Ad sirala'}
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Stats */}
      <div className="px-4 pt-3 max-w-5xl mx-auto">
        <p className="text-xs text-[var(--color-text-muted)]">
          {filtered.length} urun listeleniyor
        </p>
      </div>

      {/* Product List */}
      <main className="px-4 py-3 max-w-5xl mx-auto pb-24">
        <div className="space-y-2">
          {filtered.slice(0, 100).map((p) => {
            const oldKey = `net${category}_old` as keyof Product;
            const newKey = `net${category}_new` as keyof Product;
            const netOld = p[oldKey] as number | null;
            const netNew = p[newKey] as number | null;
            const change = pctChange(netOld, netNew);
            const isExpanded = expanded === p.code;
            const hasBoth = p.brutOld != null && p.brutNew != null;

            return (
              <div
                key={p.code}
                className={cn(
                  'rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] overflow-hidden',
                  'transition-shadow active:scale-[0.99]',
                  isExpanded && 'shadow-lg',
                )}
              >
                {/* Card Header - tappable */}
                <button
                  onClick={() => toggle(p.code)}
                  className="w-full text-left p-3.5 touch-manipulation"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[var(--color-surface-alt)] text-[var(--color-text-muted)]">
                          {p.code}
                        </span>
                        <span className="text-[10px] text-[var(--color-text-muted)]">{p.size}</span>
                      </div>
                      <p className="text-sm font-medium text-[var(--color-text)] truncate">
                        {p.name}
                      </p>
                      <p className="text-xs text-[var(--color-text-muted)]">{p.series}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {change != null ? (
                        <span
                          className={cn(
                            'inline-flex items-center gap-0.5 px-2 py-1 rounded-lg text-xs font-bold',
                            change > 0 && 'bg-[var(--color-danger)]/10 text-[var(--color-danger)]',
                            change < 0 && 'bg-[var(--color-success)]/10 text-[var(--color-success)]',
                            change === 0 && 'bg-[var(--color-surface-alt)] text-[var(--color-text-muted)]',
                          )}
                        >
                          {change > 0 ? <TrendingUp size={12} /> : change < 0 ? <TrendingDown size={12} /> : <Minus size={12} />}
                          {change > 0 ? '+' : ''}{change.toFixed(1)}%
                        </span>
                      ) : (
                        <span className="text-[10px] px-2 py-1 rounded-lg bg-[var(--color-surface-alt)] text-[var(--color-text-muted)]">
                          {!p.brutOld ? 'Yeni' : 'Eski'}
                        </span>
                      )}
                      {isExpanded ? <ChevronUp size={16} className="text-[var(--color-text-muted)]" /> : <ChevronDown size={16} className="text-[var(--color-text-muted)]" />}
                    </div>
                  </div>

                  {/* Quick comparison line */}
                  {hasBoth && (
                    <div className="flex items-center gap-3 mt-2 text-xs">
                      <span className="text-[var(--color-text-muted)]">
                        Eski: <strong className="text-[var(--color-text)]">{fmt(netOld)}</strong>
                      </span>
                      <span className="text-[var(--color-primary)]">→</span>
                      <span className="text-[var(--color-text-muted)]">
                        Yeni: <strong className="text-[var(--color-text)]">{fmt(netNew)}</strong>
                      </span>
                      <span className="text-[var(--color-text-muted)]">TL/{p.unit}</span>
                    </div>
                  )}
                </button>

                {/* Expanded Detail */}
                {isExpanded && (
                  <div className="border-t border-[var(--color-border)] bg-[var(--color-surface-alt)] p-3.5 space-y-3">
                    {/* Brüt Comparison */}
                    <div>
                      <h4 className="text-xs font-semibold text-[var(--color-text-muted)] uppercase mb-2">Brut Fiyat</h4>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="p-2.5 rounded-xl bg-[var(--color-surface)]">
                          <p className="text-[10px] text-[var(--color-text-muted)]">Eski Brut</p>
                          <p className="text-base font-bold">{fmt(p.brutOld)}</p>
                        </div>
                        <div className="p-2.5 rounded-xl bg-[var(--color-surface)]">
                          <p className="text-[10px] text-[var(--color-text-muted)]">Yeni Brut</p>
                          <p className="text-base font-bold">{fmt(p.brutNew)}</p>
                        </div>
                      </div>
                      {p.brutOld && p.brutNew && (
                        <p className="text-xs text-center mt-1.5 text-[var(--color-text-muted)]">
                          Brut Fark: <strong className={p.brutNew > p.brutOld ? 'text-[var(--color-danger)]' : 'text-[var(--color-success)]'}>
                            {p.brutNew > p.brutOld ? '+' : ''}{fmt(p.brutNew - p.brutOld)} TL
                            ({pctChange(p.brutOld, p.brutNew)?.toFixed(1)}%)
                          </strong>
                        </p>
                      )}
                    </div>

                    {/* All Categories */}
                    <div>
                      <h4 className="text-xs font-semibold text-[var(--color-text-muted)] uppercase mb-2">Tum Kategoriler - Net Fiyat</h4>
                      <div className="overflow-x-auto -mx-1">
                        <table className="w-full text-xs">
                          <thead>
                            <tr className="text-[var(--color-text-muted)]">
                              <th className="text-left py-1.5 px-2 font-medium">Grup</th>
                              <th className="text-right py-1.5 px-2 font-medium">Eski</th>
                              <th className="text-right py-1.5 px-2 font-medium">Yeni</th>
                              <th className="text-right py-1.5 px-2 font-medium">Fark</th>
                              <th className="text-right py-1.5 px-2 font-medium">%</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(['A', 'B', 'C'] as Category[]).map((cat) => {
                              const oKey = `net${cat}_old` as keyof Product;
                              const nKey = `net${cat}_new` as keyof Product;
                              const oVal = p[oKey] as number | null;
                              const nVal = p[nKey] as number | null;
                              const diff = oVal && nVal ? nVal - oVal : null;
                              const pct = pctChange(oVal, nVal);
                              const isActive = cat === category;

                              return (
                                <tr
                                  key={cat}
                                  className={cn(
                                    'border-t border-[var(--color-border)]',
                                    isActive && 'bg-[var(--color-primary)]/5',
                                  )}
                                >
                                  <td className="py-2 px-2">
                                    <span className={cn('font-semibold', isActive && 'text-[var(--color-primary)]')}>
                                      {cat}
                                    </span>
                                    <span className="text-[var(--color-text-muted)] ml-1">
                                      %{data.discounts.old[cat]}→%{data.discounts.new[cat]}
                                    </span>
                                  </td>
                                  <td className="text-right py-2 px-2 font-mono">{fmt(oVal)}</td>
                                  <td className="text-right py-2 px-2 font-mono font-semibold">{fmt(nVal)}</td>
                                  <td className={cn(
                                    'text-right py-2 px-2 font-mono font-semibold',
                                    diff && diff > 0 && 'text-[var(--color-danger)]',
                                    diff && diff < 0 && 'text-[var(--color-success)]',
                                  )}>
                                    {diff != null ? `${diff > 0 ? '+' : ''}${fmt(diff)}` : '-'}
                                  </td>
                                  <td className={cn(
                                    'text-right py-2 px-2 font-semibold',
                                    pct && pct > 0 && 'text-[var(--color-danger)]',
                                    pct && pct < 0 && 'text-[var(--color-success)]',
                                  )}>
                                    {pct != null ? `${pct > 0 ? '+' : ''}${pct.toFixed(1)}%` : '-'}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {filtered.length > 100 && (
            <p className="text-center text-xs text-[var(--color-text-muted)] py-4">
              Ilk 100 urun gosteriliyor. Aramayı daraltın.
            </p>
          )}

          {filtered.length === 0 && (
            <div className="text-center py-16">
              <p className="text-[var(--color-text-muted)]">Urun bulunamadi</p>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
