import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowLeft, Save } from 'lucide-react';
import { db } from '../db/database';
import { createBook, updateBook } from '../db/queries';
import { BookCover } from '../components/BookCover';
import { StarRating } from '../components/StarRating';
import { useToast } from '../hooks/useToast';
import type { BookStatus } from '../types/models';

export function BookForm() {
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);
  const numericId = id ? Number(id) : undefined;
  const navigate = useNavigate();
  const { showToast } = useToast();

  const existingBook = useLiveQuery(
    () => (numericId && Number.isFinite(numericId) ? db.books.get(numericId) : undefined),
    [numericId],
  );

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [status, setStatus] = useState<BookStatus>('reading');
  const [rating, setRating] = useState<number | undefined>(undefined);
  const [totalPages, setTotalPages] = useState('');
  const [startedAt, setStartedAt] = useState('');
  const [finishedAt, setFinishedAt] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hydratedId, setHydratedId] = useState<number | undefined>(undefined);

  useEffect(() => {
    if (existingBook && existingBook.id !== hydratedId) {
      setTitle(existingBook.title);
      setAuthor(existingBook.author);
      setStatus(existingBook.status);
      setRating(existingBook.rating);
      setTotalPages(existingBook.totalPages ? String(existingBook.totalPages) : '');
      setStartedAt(existingBook.startedAt ?? '');
      setFinishedAt(existingBook.finishedAt ?? '');
      setCoverUrl(existingBook.coverUrl ?? '');
      setHydratedId(existingBook.id);
    }
  }, [existingBook, hydratedId]);

  if (isEditing && existingBook === undefined && numericId) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-36 animate-pulse rounded-lg bg-surface-muted" />
        <div className="h-96 animate-pulse rounded-2xl border border-border bg-surface" />
      </div>
    );
  }

  if (isEditing && !existingBook) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-6 text-center">
        <h1 className="font-serif text-xl font-semibold text-ink">
          Book not found
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          This book may have been deleted.
        </p>
        <Link
          to="/"
          className="mt-4 inline-flex min-h-[44px] items-center rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white"
        >
          Back to Library
        </Link>
      </div>
    );
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError('Please enter a book title.');
      return;
    }
    if (!author.trim()) {
      setError('Please enter the author name.');
      return;
    }

    const parsedPages = totalPages.trim() ? Number(totalPages.trim()) : undefined;
    if (
      parsedPages !== undefined &&
      (!Number.isInteger(parsedPages) || parsedPages <= 0)
    ) {
      setError('Total pages must be a positive whole number.');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        title,
        author,
        status,
        rating,
        totalPages: parsedPages,
        startedAt: startedAt || undefined,
        finishedAt: finishedAt || undefined,
        coverUrl: coverUrl.trim() || undefined,
      };

      if (isEditing && numericId) {
        await updateBook(numericId, payload);
        showToast({ message: 'Book details updated.' });
        navigate(`/book/${numericId}`, { replace: true });
      } else {
        const createdId = await createBook(payload);
        showToast({ message: 'Book added to your library.' });
        navigate(`/book/${createdId}`, { replace: true });
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to save book. Please try again.',
      );
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Link
          to={isEditing && numericId ? `/book/${numericId}` : '/'}
          aria-label="Go back"
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-surface text-ink transition hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-accent"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </Link>
        <div>
          <h1 className="font-serif text-2xl font-bold text-ink">
            {isEditing ? 'Edit Book' : 'Add a Book'}
          </h1>
          <p className="text-sm text-ink-muted">
            {isEditing
              ? 'Update your reading progress, rating, or book details.'
              : 'Record a book you are reading, finished, or plan to read.'}
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-5 rounded-2xl border border-border bg-surface p-5 shadow-xs sm:p-6"
      >
        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-danger"
          >
            {error}
          </div>
        )}

        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <div className="flex flex-col items-center gap-2">
            <BookCover
              title={title || 'New Book'}
              coverUrl={coverUrl.trim() || undefined}
              size="lg"
            />
            <span className="text-xs text-ink-muted">Cover preview</span>
          </div>

          <div className="flex-1 space-y-4">
            <div>
              <label
                htmlFor="book-title"
                className="mb-1.5 block text-sm font-medium text-ink"
              >
                Title <span className="text-danger">*</span>
              </label>
              <input
                id="book-title"
                type="text"
                required
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. Piranesi"
                className="min-h-[44px] w-full rounded-xl border border-border bg-paper px-3.5 py-2 font-serif text-base text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="book-author"
                className="mb-1.5 block text-sm font-medium text-ink"
              >
                Author <span className="text-danger">*</span>
              </label>
              <input
                id="book-author"
                type="text"
                required
                value={author}
                onChange={(event) => setAuthor(event.target.value)}
                placeholder="e.g. Susanna Clarke"
                className="min-h-[44px] w-full rounded-xl border border-border bg-paper px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="book-status"
                  className="mb-1.5 block text-sm font-medium text-ink"
                >
                  Status
                </label>
                <select
                  id="book-status"
                  value={status}
                  onChange={(event) => setStatus(event.target.value as BookStatus)}
                  className="min-h-[44px] w-full rounded-xl border border-border bg-paper px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                >
                  <option value="reading">Reading</option>
                  <option value="finished">Finished</option>
                  <option value="wishlist">Wishlist</option>
                  <option value="dropped">Dropped</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="book-pages"
                  className="mb-1.5 block text-sm font-medium text-ink"
                >
                  Total pages
                </label>
                <input
                  id="book-pages"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  value={totalPages}
                  onChange={(event) => setTotalPages(event.target.value)}
                  placeholder="Optional"
                  className="min-h-[44px] w-full rounded-xl border border-border bg-paper px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        <div>
          <span className="mb-1.5 block text-sm font-medium text-ink">
            Rating
          </span>
          <StarRating value={rating} onChange={setRating} label="Book rating" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="book-started"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Started date
            </label>
            <input
              id="book-started"
              type="date"
              value={startedAt}
              onChange={(event) => setStartedAt(event.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-border bg-paper px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="book-finished"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Finished date
            </label>
            <input
              id="book-finished"
              type="date"
              value={finishedAt}
              onChange={(event) => setFinishedAt(event.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-border bg-paper px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="book-cover-url"
            className="mb-1.5 block text-sm font-medium text-ink"
          >
            Cover image URL
          </label>
          <input
            id="book-cover-url"
            type="url"
            value={coverUrl}
            onChange={(event) => setCoverUrl(event.target.value)}
            placeholder="https://covers.openlibrary.org/b/id/..."
            className="min-h-[44px] w-full rounded-xl border border-border bg-paper px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
          />
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
          <Link
            to={isEditing && numericId ? `/book/${numericId}` : '/'}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-border bg-surface px-5 py-2.5 text-sm font-medium text-ink transition hover:bg-surface-muted"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-accent-hover disabled:opacity-60"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            {isSubmitting
              ? 'Saving…'
              : isEditing
                ? 'Save changes'
                : 'Add book'}
          </button>
        </div>
      </form>
    </div>
  );
}
