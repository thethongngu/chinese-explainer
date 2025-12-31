import { writable } from 'svelte/store';
import type { SavedCard } from './types';

export const savedCards = writable<SavedCard[]>([]);
