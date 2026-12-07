import type { Photo } from '../photo/contracts.ts';
export type Category = { id: string; label: string };
export type Item = {
  _id: string; title: string; category: string; description: string;
  extra: string; foundAt: string; status: 'stored' | 'returned';
  detail?: string; handedToOffice?: boolean; photo?: Photo; hasPhoto?: boolean;
};
export type StoredItem = Item & { reporterPhone?: string };
export type ItemQuery = { q?: string; category?: string };
export interface ItemStore {
  kind: 'mongodb' | 'memory';
  list(query: ItemQuery): Promise<Item[]>;
  get(id: string): Promise<Item | null>;
  create(item: StoredItem): Promise<Item>;
  setPhoto(id: string, photo: Photo): Promise<Item | null>;
}
// Явная публичная проекция: контакт не попадёт в ответ даже после смены хранилища.
export function publicItem(item: StoredItem, includePhoto = true): Item {
  return { _id: item._id, title: item.title, category: item.category,
    description: item.description, extra: item.extra, foundAt: item.foundAt,
    status: item.status, detail: item.detail, handedToOffice: item.handedToOffice, hasPhoto: Boolean(item.photo),
    ...(includePhoto && item.photo ? { photo: item.photo } : {}) };
}
