import type { BookStatus } from '../types/models';

export const BOOK_STATUS_META: Record<
  BookStatus,
  { label: string; className: string }
> = {
  reading: {
    label: 'Reading',
    className:
      'bg-accent-soft text-accent border border-accent/20',
  },
  finished: {
    label: 'Finished',
    className:
      'bg-emerald-500/12 text-success border border-emerald-500/25',
  },
  wishlist: {
    label: 'Wishlist',
    className:
      'bg-surface-muted text-ink-muted border border-border',
  },
  dropped: {
    label: 'Dropped',
    className:
      'bg-red-500/10 text-danger border border-red-500/20',
  },
};

export function StatusBadge({ status }: { status: BookStatus }) {
  const meta = BOOK_STATUS_META[status];
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${meta.className}`}
    >
      {meta.label}
    </span>
  );
}
