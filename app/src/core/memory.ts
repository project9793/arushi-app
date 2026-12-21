/**
 * Yaad rakhne wali baatein. Sab kuch is device par localStorage me rehta hai
 * aur har session ke system instruction me jud jata hai.
 */

export interface MemoryNote {
  id: string;
  text: string;
  at: number;
}

const KEY = 'arushi.memory.v1';
const MAX_NOTES = 40;
const MAX_CHARS = 4000;

export function loadMemory(): MemoryNote[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as MemoryNote[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((note) => note && typeof note.text === 'string').slice(-MAX_NOTES);
  } catch {
    return [];
  }
}

function save(notes: MemoryNote[]): MemoryNote[] {
  const trimmed = notes.slice(-MAX_NOTES);
  try {
    localStorage.setItem(KEY, JSON.stringify(trimmed));
  } catch {
    // storage bhar gaya ho to chup-chaap ignore karo
  }
  return trimmed;
}

export function addMemory(text: string): MemoryNote[] {
  const clean = text.trim().slice(0, 500);
  if (!clean) return loadMemory();
  const notes = loadMemory();
  if (notes.some((note) => note.text.toLowerCase() === clean.toLowerCase())) return notes;
  notes.push({ id: `mem-${Date.now()}`, text: clean, at: Date.now() });
  return save(notes);
}

export function removeMemory(id: string): MemoryNote[] {
  return save(loadMemory().filter((note) => note.id !== id));
}

export function clearMemory(): MemoryNote[] {
  return save([]);
}

/** System instruction ke liye memory ka hissa. */
export function memoryPrompt(): string {
  const notes = loadMemory();
  if (notes.length === 0) return '';
  const lines = notes.map((note) => `- ${note.text}`).join('\n');
  return `\n\nYe baatein user ke baare me pehle se yaad hain, inhe yaad rakho aur jahan matlab bane wahi use karo (bina har baar dohrae):\n${lines.slice(0, MAX_CHARS)}\n`;
}
