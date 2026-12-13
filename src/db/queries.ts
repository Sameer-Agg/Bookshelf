import { db } from './database';
import type { Book, Note, SavedWord } from '../types/models';

export type BookInput = Omit<Book, 'id' | 'createdAt' | 'updatedAt'>;
export type NoteInput = Omit<Note, 'id' | 'createdAt' | 'updatedAt'>;

export async function createBook(input: BookInput): Promise<number> {
  const now = Date.now();
  return db.books.add({
    ...input,
    title: input.title.trim(),
    author: input.author.trim(),
    coverUrl: input.coverUrl?.trim() || undefined,
    startedAt: input.startedAt || undefined,
    finishedAt: input.finishedAt || undefined,
    createdAt: now,
    updatedAt: now,
  });
}

export async function updateBook(
  id: number,
  updates: Partial<BookInput>,
): Promise<number> {
  const cleaned: Partial<Book> = {
    ...updates,
    updatedAt: Date.now(),
  };

  if (updates.title !== undefined) {
    cleaned.title = updates.title.trim();
  }
  if (updates.author !== undefined) {
    cleaned.author = updates.author.trim();
  }
  if (updates.coverUrl !== undefined) {
    cleaned.coverUrl = updates.coverUrl.trim() || undefined;
  }
  if (updates.startedAt !== undefined) {
    cleaned.startedAt = updates.startedAt || undefined;
  }
  if (updates.finishedAt !== undefined) {
    cleaned.finishedAt = updates.finishedAt || undefined;
  }

  return db.books.update(id, cleaned);
}

export interface DeletedBookSnapshot {
  book: Book;
  notes: Note[];
  words: SavedWord[];
}

export async function deleteBookWithChildren(
  bookId: number,
): Promise<DeletedBookSnapshot | null> {
  return db.transaction('rw', db.books, db.notes, db.words, async () => {
    const book = await db.books.get(bookId);
    if (!book) return null;

    const notes = await db.notes.where('bookId').equals(bookId).toArray();
    const words = await db.words.where('bookId').equals(bookId).toArray();

    await db.notes.where('bookId').equals(bookId).delete();
    await db.words.where('bookId').equals(bookId).delete();
    await db.books.delete(bookId);

    return { book, notes, words };
  });
}

export async function restoreDeletedBook(
  snapshot: DeletedBookSnapshot,
): Promise<void> {
  await db.transaction('rw', db.books, db.notes, db.words, async () => {
    await db.books.put(snapshot.book);
    if (snapshot.notes.length > 0) {
      await db.notes.bulkPut(snapshot.notes);
    }
    if (snapshot.words.length > 0) {
      await db.words.bulkPut(snapshot.words);
    }
  });
}

export async function createNote(input: NoteInput): Promise<number> {
  const now = Date.now();
  return db.transaction('rw', db.notes, db.books, async () => {
    const noteId = await db.notes.add({
      ...input,
      content: input.content.trim(),
      createdAt: now,
      updatedAt: now,
    });
    await db.books.update(input.bookId, { updatedAt: now });
    return noteId;
  });
}

export async function updateNote(
  id: number,
  bookId: number,
  updates: Pick<NoteInput, 'content' | 'pageNumber'>,
): Promise<void> {
  const now = Date.now();
  await db.transaction('rw', db.notes, db.books, async () => {
    await db.notes.update(id, {
      content: updates.content.trim(),
      pageNumber: updates.pageNumber,
      updatedAt: now,
    });
    await db.books.update(bookId, { updatedAt: now });
  });
}

export async function deleteNote(id: number): Promise<Note | null> {
  const existing = await db.notes.get(id);
  if (!existing) return null;
  await db.notes.delete(id);
  return existing;
}

export async function restoreNote(note: Note): Promise<void> {
  await db.notes.put(note);
}
