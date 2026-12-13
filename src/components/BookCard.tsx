import { Link } from 'react-router-dom';
import { BookMarked } from 'lucide-react';
import type { Book, LibraryViewMode } from '../types/models';
import { BookCover } from './BookCover';
import { StarRating } from './StarRating';
import { StatusBadge } from './StatusBadge';

interface BookCardProps {
  book: Book;
  wordCount: number;
  viewMode: LibraryViewMode;
}

export function BookCard({ book, wordCount, viewMode }: BookCardProps) {
  const bookHref = `/book/${book.id}`;

  if (viewMode === 'list') {
    return (
      <Link
        to={bookHref}
        className="group flex items-center gap-4 rounded-2xl border border-border bg-surface p-3.5 shadow-xs transition hover:border-accent/40 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <BookCover title={book.title} coverUrl={book.coverUrl} size="sm" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate font-serif text-base font-semibold text-ink group-hover:text-accent">
              {book.title}
            </h2>
            <StatusBadge status={book.status} />
          </div>
          <p className="mt-0.5 truncate text-sm text-ink-muted">{book.author}</p>
          <div className="mt-2 flex flex-wrap items-center gap-4">
            <StarRating value={book.rating} readonly size="sm" />
            <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
              <BookMarked className="h-3.5 w-3.5" aria-hidden="true" />
              {wordCount} {wordCount === 1 ? 'word' : 'words'}
            </span>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      to={bookHref}
      className="group flex flex-col rounded-2xl border border-border bg-surface p-4 shadow-xs transition hover:border-accent/40 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <div className="flex gap-3.5">
        <BookCover title={book.title} coverUrl={book.coverUrl} size="md" />
        <div className="min-w-0 flex-1">
          <StatusBadge status={book.status} />
          <h2 className="mt-2 line-clamp-2 font-serif text-base leading-snug font-semibold text-ink group-hover:text-accent">
            {book.title}
          </h2>
          <p className="mt-1 truncate text-sm text-ink-muted">{book.author}</p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3">
        <StarRating value={book.rating} readonly size="sm" />
        <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted">
          <BookMarked className="h-3.5 w-3.5" aria-hidden="true" />
          {wordCount} {wordCount === 1 ? 'word' : 'words'}
        </span>
      </div>
    </Link>
  );
}
