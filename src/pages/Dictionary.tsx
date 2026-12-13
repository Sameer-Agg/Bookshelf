import { Search } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';

export function Dictionary() {
  return (
    <div className="space-y-5">
      <h1 className="font-serif text-2xl font-bold text-ink sm:text-3xl">
        Dictionary
      </h1>
      <EmptyState
        icon={<Search className="h-6 w-6" aria-hidden="true" />}
        title="Dictionary coming in Phase 2"
        description="Look up words online with automatic offline caching and save definitions directly to any book."
      />
    </div>
  );
}
