import { BrowserKeyValueStorage } from './browser-storage';
import type { KeyValueStorage } from './storage.port';

export const storage: KeyValueStorage = new BrowserKeyValueStorage();
