import { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { getBookInitials } from '../lib/text';

interface BookCoverProps {
  title: string;
  coverUrl?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BookCoverProps['size']>, string> = {
  sm: 'h-20 w-14 text-xs rounded-md',
  md: 'h-28 w-20 text-sm rounded-lg',
  lg: 'h-44 w-30 text-lg rounded-xl',
};

export function BookCover({
  title,
  coverUrl,
  size = 'md',
  className = '',
}: BookCoverProps) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(coverUrl) && !failed;

  return (
    <div
      className={`relative shrink-0 overflow-hidden border border-border bg-surface-muted shadow-xs ${SIZE_CLASSES[size]} ${className}`}
    >
      {showImage ? (
        <img
          src={coverUrl}
          alt={`Cover of ${title}`}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-gradient-to-br from-surface-muted to-accent-soft/60 p-2 text-center">
          <BookOpen className="h-4 w-4 text-accent/70" aria-hidden="true" />
          <span className="font-serif font-semibold tracking-wide text-ink-muted">
            {getBookInitials(title)}
          </span>
        </div>
      )}
    </div>
  );
}
