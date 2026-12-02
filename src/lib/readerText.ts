export function deriveTitle(text: string, fallback = 'Untitled paste'): string {
  const line = text
    .split('\n')
    .map((value) => value.trim())
    .find((value) => value.length > 0);

  if (!line) return fallback;

  const cleaned = line
    .replace(/^#{1,6}\s*/, '')
    .replace(/^>\s*/, '')
    .replace(/^[-*+]\s+/, '')
    .replace(/^\d+[.)]\s+/, '')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_~`]/g, '')
    .replace(/\\[A-Za-z]+\*?/g, '')
    .replace(/[{}[\]$]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return fallback;
  return cleaned.length > 72 ? `${cleaned.slice(0, 69).trimEnd()}…` : cleaned;
}

export function readerTitle(sourceTitle: string, text: string): string {
  return sourceTitle.trim() || deriveTitle(text);
}
