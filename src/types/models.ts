export type BookStatus = 'reading' | 'finished' | 'wishlist' | 'dropped';

export interface Book {
  id?: number;
  title: string;
  author: string;
  coverUrl?: string;
  totalPages?: number;
  status: BookStatus;
  rating?: number; // 0 to 5 in 0.5 increments
  startedAt?: string; // ISO YYYY-MM-DD
  finishedAt?: string; // ISO YYYY-MM-DD
  createdAt: number;
  updatedAt: number;
}

export interface Note {
  id?: number;
  bookId: number;
  content: string;
  pageNumber?: number;
  createdAt: number;
  updatedAt: number;
}

export interface SavedWord {
  id?: number;
  bookId: number;
  word: string; // lowercased
  phonetic?: string;
  partOfSpeech?: string;
  meaning: string;
  example?: string;
  audioUrl?: string;
  pageNumber?: number;
  learned: boolean;
  createdAt: number;
}

export interface DictionaryDefinitionItem {
  definition: string;
  example?: string;
  synonyms: string[];
}

export interface DictionaryMeaningGroup {
  partOfSpeech: string;
  definitions: DictionaryDefinitionItem[];
  synonyms: string[];
}

export interface NormalizedDictionaryEntry {
  word: string;
  phonetic?: string;
  audioUrl?: string;
  meanings: DictionaryMeaningGroup[];
}

export type DictionarySource = 'dictionaryapi' | 'wiktionary';

export interface DictionaryCacheEntry {
  word: string; // primary key (lowercased)
  entry: NormalizedDictionaryEntry;
  source: DictionarySource;
  cachedAt: number;
}

export type BookSortOption = 'updatedAt' | 'rating' | 'title';
export type LibraryViewMode = 'grid' | 'list';
