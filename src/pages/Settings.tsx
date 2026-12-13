import { Settings as SettingsIcon } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';

export function Settings() {
  return (
    <div className="space-y-5">
      <h1 className="font-serif text-2xl font-bold text-ink sm:text-3xl">
        Settings
      </h1>
      <EmptyState
        icon={<SettingsIcon className="h-6 w-6" aria-hidden="true" />}
        title="Settings coming in Phase 3"
        description="JSON backup export/import, dictionary cache controls, and theme switcher will live here."
      />
    </div>
  );
}
