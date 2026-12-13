import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowLeft,
  BookMarked,
  Calendar,
  Edit3,
  FileText,
  NotebookPen,
  Plus,
  Trash2,
} from 'lucide-react';
import { db } from '../db/database';
import {
  createNote,
  deleteBookWithChildren,
  deleteNote,
  restoreDeletedBook,
  restoreNote,
  updateBook,
  updateNote,
} from '../db/queries';
import { BookCover } from '../components/BookCover';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { StarRating } from '../components/StarRating';
import { StatusBadge } from '../components/StatusBadge';
import { Tabs, type TabItem } from '../components/Tabs';
import { useToast } from '../hooks/useToast';
import { formatIsoDate, formatRelativeDate, formatTimestamp } from '../lib/date';
import type { BookStatus, Note } from '../types/models';

type DetailTab = 'overview' | 'notes' | 'words';

export function BookDetail() {
  const { id } = useParams<{ id: string }>();
  const bookId = Number(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<DetailTab>('overview');
  const [confirmDeleteBook, setConfirmDeleteBook] = useState(false);

  // Notes composer state
  const [noteContent, setNoteContent] = useState('');
  const [notePage, setNotePage] = useState('');
  const [noteError, setNoteError] = useState<string | null>(null);
  const [isSavingNote, setIsSavingNote] = useState(false);

  // Note editing state
  const [editingNoteId, setEditingNoteId] = useState<number | null>(null);
  const [editContent, setEditContent] = useState('');
  const [editPage, setEditPage] = useState('');
  const [notePendingDelete, setNotePendingDelete] = useState<Note | null>(null);

  const book = useLiveQuery(
    () => (Number.isFinite(bookId) ? db.books.get(bookId) : undefined),
    [bookId],
  );

  const notes = useLiveQuery(
    async () => {
      if (!Number.isFinite(bookId)) return [];
      const rows = await db.notes.where('bookId').equals(bookId).toArray();
      return rows.sort((a, b) => b.createdAt - a.createdAt);
    },
    [bookId],
  );

  const wordsCount = useLiveQuery(
    () =>
      Number.isFinite(bookId)
        ? db.words.where('bookId').equals(bookId).count()
        : 0,
    [bookId],
  );

  if (book === undefined && Number.isFinite(bookId)) {
    return (
      <div className="space-y-4">
        <div className="h-10 w-40 animate-pulse rounded-xl bg-surface-muted" />
        <div className="h-64 animate-pulse rounded-2xl border border-border bg-surface" />
      </div>
    );
  }

  if (!book || !book.id) {
    return (
      <EmptyState
        icon={<FileText className="h-6 w-6" aria-hidden="true" />}
        title="Book not found"
        description="This book does not exist or has been removed."
        action={
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white"
          >
            Back to Library
          </Link>
        }
      />
    );
  }

  const tabs: TabItem<DetailTab>[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'notes', label: 'Notes', count: notes?.length ?? 0 },
    { id: 'words', label: 'Words', count: wordsCount ?? 0 },
  ];

  const handleStatusChange = async (nextStatus: BookStatus) => {
    if (!book.id) return;
    await updateBook(book.id, { status: nextStatus });
    showToast({ message: `Status updated to ${nextStatus}.` });
  };

  const handleRatingChange = async (nextRating: number | undefined) => {
    if (!book.id) return;
    await updateBook(book.id, { rating: nextRating });
  };

  const handleDeleteBook = async () => {
    if (!book.id) return;
    const snapshot = await deleteBookWithChildren(book.id);
    setConfirmDeleteBook(false);
    navigate('/', { replace: true });
    if (snapshot) {
      showToast({
        message: `Deleted "${snapshot.book.title}".`,
        actionLabel: 'Undo',
        onAction: async () => {
          await restoreDeletedBook(snapshot);
        },
      });
    }
  };

  const parseOptionalPage = (raw: string): number | undefined | 'invalid' => {
    const trimmed = raw.trim();
    if (!trimmed) return undefined;
    const num = Number(trimmed);
    if (!Number.isInteger(num) || num <= 0) return 'invalid';
    return num;
  };

  const handleAddNote = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNoteError(null);
    if (!noteContent.trim()) {
      setNoteError('Write something before saving your note.');
      return;
    }

    const parsedPage = parseOptionalPage(notePage);
    if (parsedPage === 'invalid') {
      setNoteError('Page number must be a positive whole number.');
      return;
    }

    setIsSavingNote(true);
    try {
      await createNote({
        bookId: book.id!,
        content: noteContent,
        pageNumber: parsedPage,
      });
      setNoteContent('');
      setNotePage('');
      showToast({ message: 'Note saved.' });
    } finally {
      setIsSavingNote(false);
    }
  };

  const startEditingNote = (note: Note) => {
    setEditingNoteId(note.id ?? null);
    setEditContent(note.content);
    setEditPage(note.pageNumber ? String(note.pageNumber) : '');
  };

  const handleSaveEditedNote = async (noteId: number) => {
    if (!editContent.trim()) return;
    const parsedPage = parseOptionalPage(editPage);
    if (parsedPage === 'invalid') {
      showToast({ message: 'Page number must be a positive whole number.' });
      return;
    }
    await updateNote(noteId, book.id!, {
      content: editContent,
      pageNumber: parsedPage,
    });
    setEditingNoteId(null);
    showToast({ message: 'Note updated.' });
  };

  const handleConfirmDeleteNote = async () => {
    if (!notePendingDelete?.id) return;
    const removed = await deleteNote(notePendingDelete.id);
    setNotePendingDelete(null);
    if (removed) {
      showToast({
        message: 'Note deleted.',
        actionLabel: 'Undo',
        onAction: async () => {
          await restoreNote(removed);
        },
      });
    }
  };

  const startedFormatted = formatIsoDate(book.startedAt);
  const finishedFormatted = formatIsoDate(book.finishedAt);

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-border bg-surface px-3.5 py-2 text-sm font-medium text-ink transition hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-accent"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Library</span>
        </Link>

        <div className="flex items-center gap-2">
          <Link
            to={`/book/${book.id}/edit`}
            aria-label="Edit book"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 py-2 text-sm font-medium text-ink transition hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-accent"
          >
            <Edit3 className="h-4 w-4" aria-hidden="true" />
            <span>Edit</span>
          </Link>
          <button
            type="button"
            onClick={() => setConfirmDeleteBook(true)}
            aria-label="Delete book"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-border bg-surface px-3 py-2 text-sm font-medium text-danger transition hover:bg-red-500/10 focus-visible:outline-2 focus-visible:outline-danger"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Book Header Summary */}
      <section className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-5 shadow-xs sm:flex-row sm:items-start">
        <BookCover title={book.title} coverUrl={book.coverUrl} size="lg" />
        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={book.status} />
            {book.totalPages && (
              <span className="text-xs text-ink-muted">
                {book.totalPages} pages
              </span>
            )}
          </div>
          <div>
            <h1 className="font-serif text-2xl font-bold text-ink sm:text-3xl">
              {book.title}
            </h1>
            <p className="mt-1 text-base text-ink-muted">{book.author}</p>
          </div>
          <StarRating
            value={book.rating}
            onChange={handleRatingChange}
            label="Book rating"
          />
        </div>
      </section>

      {/* Tabs */}
      <Tabs
        items={tabs}
        activeTab={activeTab}
        onChange={setActiveTab}
        ariaLabel="Book sections"
      />

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <section className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => setActiveTab('notes')}
              className="rounded-2xl border border-border bg-surface p-4 text-left transition hover:border-accent/40 focus-visible:outline-2 focus-visible:outline-accent"
            >
              <div className="flex items-center gap-2 text-xs font-medium text-ink-muted">
                <NotebookPen className="h-4 w-4 text-accent" aria-hidden="true" />
                <span>Notes</span>
              </div>
              <p className="mt-2 font-serif text-2xl font-bold text-ink">
                {notes?.length ?? 0}
              </p>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('words')}
              className="rounded-2xl border border-border bg-surface p-4 text-left transition hover:border-accent/40 focus-visible:outline-2 focus-visible:outline-accent"
            >
              <div className="flex items-center gap-2 text-xs font-medium text-ink-muted">
                <BookMarked className="h-4 w-4 text-accent" aria-hidden="true" />
                <span>Saved Words</span>
              </div>
              <p className="mt-2 font-serif text-2xl font-bold text-ink">
                {wordsCount ?? 0}
              </p>
            </button>

            <div className="col-span-2 rounded-2xl border border-border bg-surface p-4 sm:col-span-1">
              <label
                htmlFor="quick-status"
                className="block text-xs font-medium text-ink-muted"
              >
                Reading status
              </label>
              <select
                id="quick-status"
                value={book.status}
                onChange={(event) =>
                  void handleStatusChange(event.target.value as BookStatus)
                }
                className="mt-2 min-h-[40px] w-full rounded-xl border border-border bg-paper px-3 text-sm font-medium text-ink focus:border-accent focus:outline-none"
              >
                <option value="reading">Reading</option>
                <option value="finished">Finished</option>
                <option value="wishlist">Wishlist</option>
                <option value="dropped">Dropped</option>
              </select>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5">
            <h2 className="text-sm font-semibold tracking-wide text-ink-muted uppercase">
              Reading Timeline
            </h2>
            <dl className="mt-3 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
              <div className="flex items-center gap-2.5">
                <Calendar className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-ink-muted">Started</dt>
                  <dd className="font-medium text-ink">
                    {startedFormatted ?? 'Not set'}
                  </dd>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Calendar className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-ink-muted">Finished</dt>
                  <dd className="font-medium text-ink">
                    {finishedFormatted ?? 'Not set'}
                  </dd>
                </div>
              </div>
            </dl>
            <p className="mt-4 border-t border-border pt-3 text-xs text-ink-muted">
              Added {formatTimestamp(book.createdAt)} &bull; Last updated{' '}
              {formatRelativeDate(book.updatedAt)}
            </p>
          </div>
        </section>
      )}

      {activeTab === 'notes' && (
        <section className="space-y-5">
          {/* Add Note Form */}
          <form
            onSubmit={handleAddNote}
            className="space-y-3 rounded-2xl border border-border bg-surface p-4 shadow-xs"
          >
            <label
              htmlFor="new-note-content"
              className="block text-sm font-semibold text-ink"
            >
              Add a reading note
            </label>
            <textarea
              id="new-note-content"
              rows={3}
              value={noteContent}
              onChange={(event) => setNoteContent(event.target.value)}
              placeholder="Capture a quote, reflection, or summary…"
              className="w-full rounded-xl border border-border bg-paper p-3 font-serif text-base leading-relaxed text-ink placeholder:font-sans placeholder:text-sm placeholder:text-ink-muted focus:border-accent focus:outline-none"
            />
            {noteError && (
              <p role="alert" className="text-xs text-danger">
                {noteError}
              </p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="new-note-page"
                  className="text-xs font-medium text-ink-muted"
                >
                  Page
                </label>
                <input
                  id="new-note-page"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  value={notePage}
                  onChange={(event) => setNotePage(event.target.value)}
                  placeholder="Optional"
                  className="min-h-[44px] w-28 rounded-xl border border-border bg-paper px-3 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSavingNote}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white transition hover:bg-accent-hover disabled:opacity-60"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                {isSavingNote ? 'Saving…' : 'Save note'}
              </button>
            </div>
          </form>

          {/* Notes List */}
          {!notes || notes.length === 0 ? (
            <EmptyState
              icon={<NotebookPen className="h-6 w-6" aria-hidden="true" />}
              title="No notes yet"
              description="Jot down passages, thoughts, or chapter takeaways as you read."
            />
          ) : (
            <ul className="space-y-3">
              {notes.map((note) => {
                const isEditingNote = editingNoteId === note.id;
                return (
                  <li
                    key={note.id}
                    className="rounded-2xl border border-border bg-surface p-4 shadow-xs"
                  >
                    {isEditingNote ? (
                      <div className="space-y-3">
                        <label
                          htmlFor={`edit-note-${note.id}`}
                          className="sr-only"
                        >
                          Edit note content
                        </label>
                        <textarea
                          id={`edit-note-${note.id}`}
                          rows={3}
                          value={editContent}
                          onChange={(event) => setEditContent(event.target.value)}
                          className="w-full rounded-xl border border-border bg-paper p-3 font-serif text-base leading-relaxed text-ink focus:border-accent focus:outline-none"
                        />
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <label
                              htmlFor={`edit-page-${note.id}`}
                              className="text-xs font-medium text-ink-muted"
                            >
                              Page
                            </label>
                            <input
                              id={`edit-page-${note.id}`}
                              type="number"
                              inputMode="numeric"
                              min={1}
                              value={editPage}
                              onChange={(event) => setEditPage(event.target.value)}
                              className="min-h-[44px] w-24 rounded-xl border border-border bg-paper px-3 text-sm text-ink focus:border-accent focus:outline-none"
                            />
                          </div>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingNoteId(null)}
                              className="min-h-[44px] rounded-xl border border-border px-3.5 py-2 text-sm font-medium text-ink hover:bg-surface-muted"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                note.id && void handleSaveEditedNote(note.id)
                              }
                              className="min-h-[44px] rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover"
                            >
                              Save
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="font-serif text-base leading-relaxed whitespace-pre-wrap text-ink">
                          {note.content}
                        </p>
                        <div className="mt-3 flex items-center justify-between gap-2 border-t border-border/60 pt-2.5 text-xs text-ink-muted">
                          <div className="flex items-center gap-2">
                            {note.pageNumber !== undefined && (
                              <span className="rounded-md bg-surface-muted px-2 py-0.5 font-medium text-ink">
                                p. {note.pageNumber}
                              </span>
                            )}
                            <span>{formatRelativeDate(note.createdAt)}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => startEditingNote(note)}
                              aria-label="Edit note"
                              className="flex h-10 w-10 items-center justify-center rounded-lg text-ink-muted transition hover:bg-surface-muted hover:text-ink"
                            >
                              <Edit3 className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setNotePendingDelete(note)}
                              aria-label="Delete note"
                              className="flex h-10 w-10 items-center justify-center rounded-lg text-ink-muted transition hover:bg-red-500/10 hover:text-danger"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}

      {activeTab === 'words' && (
        <EmptyState
          icon={<BookMarked className="h-6 w-6" aria-hidden="true" />}
          title="Vocabulary list coming in Phase 2"
          description="Soon you will be able to look up unfamiliar words and save definitions directly into this book."
        />
      )}

      {/* Confirm Delete Book */}
      <ConfirmDialog
        open={confirmDeleteBook}
        title="Delete this book?"
        description={`"${book.title}" and all of its notes and saved words will be removed. You can undo right after deleting.`}
        confirmLabel="Delete book"
        destructive
        onConfirm={() => void handleDeleteBook()}
        onCancel={() => setConfirmDeleteBook(false)}
      />

      {/* Confirm Delete Note */}
      <ConfirmDialog
        open={notePendingDelete !== null}
        title="Delete this note?"
        description="This note will be removed from your book journal."
        confirmLabel="Delete note"
        destructive
        onConfirm={() => void handleConfirmDeleteNote()}
        onCancel={() => setNotePendingDelete(null)}
      />
    </div>
  );
}
