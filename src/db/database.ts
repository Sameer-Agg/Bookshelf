import Dexie, { type Table } from 'dexie';
import type {
  Book,
  DictionaryCacheEntry,
  Note,
  SavedWord,
} from '../types/models';

export class ReadwiseLiteDatabase extends Dexie {
  books!: Table<Book, number>;
  notes!: Table<Note, number>;
  words!: Table<SavedWord, number>;
  dictionaryCache!: Table<DictionaryCacheEntry, string>;

  constructor() {
    super('readwise-lite-db');
    this.version(1).stores({
      books: '++id, status, updatedAt',
      notes: '++id, bookId',
      words: '++id, bookId, word, &[bookId+word]',
      dictionaryCache: 'word',
    });
  }
}

export const db = new ReadwiseLiteDatabase();
