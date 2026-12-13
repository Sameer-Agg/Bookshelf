import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  BookOpen,
  LayoutGrid,
  List,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { db } from '../db/database';
import { BookCard } from '../components/BookCard';
import { EmptyState } from '../components/EmptyState';
import { useDebounce } from '../hooks/useDebounce';
import type {
  BookSortOption,
  BookStatus,
  LibraryViewMode,
} from '../types/models';

type StatusFilter = 'all' | BookStatus;

const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'reading', label: 'Reading' },
  { value: 'finished', label: 'Finished' },
  { value: 'wishlist', label: 'Wishlist' },
  { value: 'dropped', label: 'Dropped' },
];

export function Library() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortBy, setSortBy] = useState<BookSortOption>('updatedAt');
  const [viewMode, setViewMode] = useState<LibraryViewMode>('grid');

  const debouncedSearch = useDebounce(search, 180);

  const books = useLiveQuery(() => db.books.toArray(), []);
  const words = useLiveQuery(() => db.words.toArray(), []);

  const wordCountsByBook = useMemo(() => {
    const counts = new Map<number, number>();
    if (!words) return counts;
    for (const item of words) {
      counts.set(item.bookId, (counts.get(item.bookId) ?? 0) + 1);
    }
    return counts;
  }, [words]);

  const filteredBooks = useMemo(() => {
    if (!books) return [];
    const query = debouncedSearch.trim().toLowerCase();

    const matched = books.filter((book) => {
      if (statusFilter !== 'all' && book.status !== statusFilter) {
        return false;
      }
      if (!query) return true;
      return (
        book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query)
      );
    });

    matched.sort((a, b) => {
      if (sortBy === 'rating') {
        return (b.rating ?? -1) - (a.rating ?? -1) || b.updatedAt - a.updatedAt;
      }
      if (sortBy === 'title') {
        return a.title.localeCompare(b.title);
      }
      return b.updatedAt - a.updatedAt;
    });

    return matched;
  }, [books, debouncedSearch, statusFilter, sortBy]);

  const isLoading = books === undefined;
  const hasAnyBooks = (books?.length ?? 0) > 0;

  return (
    <div className="space-y-5">
      {/* Header */}
      <header className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Library
          </h1>
          <p className="mt-0.5 text-sm text-ink-muted">
            {isLoading
              ? 'Loading your shelf…'
              : `${books.length} ${books.length === 1 ? 'book' : 'books'} on your shelf`}
          </p>
        </div>

        <div
          role="group"
          aria-label="View mode"
          className="inline-flex rounded-xl border border-border bg-surface p-1"
        >
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            aria-label="Grid view"
            aria-pressed={viewMode === 'grid'}
            className={`flex h-10 w-10 items-center justify-center rounded-lg transition focus-visible:outline-2 focus-visible:outline-accent ${
              viewMode === 'grid'
                ? 'bg-accent-soft text-accent'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <LayoutGrid className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            aria-label="List view"
            aria-pressed={viewMode === 'list'}
            className={`flex h-10 w-10 items-center justify-center rounded-lg transition focus-visible:outline-2 focus-visible:outline-accent ${
              viewMode === 'list'
                ? 'bg-accent-soft text-accent'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <List className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Search and Sort */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <label htmlFor="library-search" className="sr-only">
            Search books by title or author
          </label>
          <input
            id="library-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by title or author…"
            className="min-h-[44px] w-full rounded-xl border border-border bg-surface pr-10 pl-10 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="absolute top-1/2 right-1.5 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-ink-muted hover:text-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="library-sort" className="text-xs font-medium text-ink-muted">
            Sort
          </label>
          <select
            id="library-sort"
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value as BookSortOption)}
            className="min-h-[44px] rounded-xl border border-border bg-surface px-3 text-sm text-ink focus:border-accent focus:outline-none"
          >
            <option value="updatedAt">Recently updated</option>
            <option value="rating">Highest rated</option>
            <option value="title">Title (A–Z)</option>
          </select>
        </div>
      </div>

      {/* Status Filter Pills */}
      <div
        role="group"
        aria-label="Filter by reading status"
        className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
      >
        {STATUS_FILTERS.map((filter) => {
          const active = statusFilter === filter.value;
          return (
            <button
              key={filter.value}
              type="button"
              aria-pressed={active}
              onClick={() => setStatusFilter(filter.value)}
              className={`min-h-[40px] shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-accent ${
                active
                  ? 'border-accent bg-accent text-white'
                  : 'border-border bg-surface text-ink-muted hover:border-accent/40 hover:text-ink'
              }`}
            >
              {filter.label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-44 animate-pulse rounded-2xl border border-border bg-surface p-4"
            >
              <div className="flex gap-3">
                <div className="h-28 w-20 rounded-lg bg-surface-muted" />
                <div className="flex-1 space-y-2 pt-2">
                  <div className="h-4 w-16 rounded-full bg-surface-muted" />
                  <div className="h-5 w-3/4 rounded bg-surface-muted" />
                  <div className="h-4 w-1/2 rounded bg-surface-muted" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : !hasAnyBooks ? (
        <EmptyState
          icon={<BookOpen className="h-6 w-6" aria-hidden="true" />}
          title="Your bookshelf is empty"
          description="Add the book you are currently reading, or books you've finished, to start keeping notes and collecting vocabulary."
          action={
            <Link
              to="/book/new"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-accent-hover"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add your first book
            </Link>
          }
        />
      ) : filteredBooks.length === 0 ? (
        <EmptyState
          icon={<Search className="h-6 w-6" aria-hidden="true" />}
          title="No matching books"
          description="Try a different search term or clear your status filter."
          action={
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setStatusFilter('all');
              }}
              className="inline-flex min-h-[44px] items-center rounded-xl border border-border bg-surface px-4 py-2 text-sm font-medium text-ink transition hover:bg-surface-muted"
            >
              Reset filters
            </button>
          }
        />
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredBooks.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              wordCount={book.id ? (wordCountsByBook.get(book.id) ?? 0) : 0}
              viewMode="grid"
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filteredBooks.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              wordCount={book.id ? (wordCountsByBook.get(book.id) ?? 0) : 0}
              viewMode="list"
            />
          ))}
        </div>
      )}

      {/* Floating Add Button */}
      <Link
        to="/book/new"
        aria-label="Add book"
        className="fixed right-5 bottom-20 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-accent text-white shadow-lg transition hover:scale-105 hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:right-8 md:bottom-8"
      >
        <Plus className="h-6 w-6" aria-hidden="true" />
      </Link>
    </div>
  );
}
