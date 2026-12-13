import { BookMarked } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';

export function Words() {
  return (
    <div className="space-y-5">
      <h1 className="font-serif text-2xl font-bold text-ink sm:text-3xl">
        All Words
      </h1>
      <EmptyState
        icon={<BookMarked className="h-6 w-6" aria-hidden="true" />}
        title="Vocabulary list coming in Phase 2"
        description="Browse, filter, and review every word you have collected across all your books."
      />
    </div>
  );
}
