import { Camera } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';

export function Scan() {
  return (
    <div className="space-y-5">
      <h1 className="font-serif text-2xl font-bold text-ink sm:text-3xl">
        Scan Page
      </h1>
      <EmptyState
        icon={<Camera className="h-6 w-6" aria-hidden="true" />}
        title="Camera OCR coming in Phase 4"
        description="Point your camera at a printed page, tap any unfamiliar word, and save its definition to your current book."
      />
    </div>
  );
}
