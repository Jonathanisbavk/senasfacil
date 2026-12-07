import type { SignEntry } from "./signDictionary";

export interface WordGroup {
  /** Index of the first item of this word in the playback sequence. */
  start: number;
  items: SignEntry[];
}

/**
 * Splits a playback sequence into the words it came from. The translation engine marks
 * the last item of every word except the final one with `pauseAfterMs`.
 */
export function groupWords(sequence: SignEntry[]): WordGroup[] {
  const groups: WordGroup[] = [];
  let current: WordGroup | null = null;
  sequence.forEach((entry, position) => {
    if (!current) {
      current = { start: position, items: [] };
      groups.push(current);
    }
    current.items.push(entry);
    if (entry.pauseAfterMs) current = null;
  });
  return groups;
}

export function groupAt(groups: WordGroup[], index: number): WordGroup | undefined {
  return groups.find((group) => index >= group.start && index < group.start + group.items.length);
}
