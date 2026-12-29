import { formatSize } from './formatSize.js';

interface Limits {
  accept: string | undefined;
  maxSize: number | undefined;
  multiple: boolean;
  /** The files that are there already. */
  current: readonly File[];
}

/**
 * Splits off the files that can't be used, and says why. The browser only
 * applies `accept` to its file picker, where people can still get around it.
 */
export function sortFiles(files: File[], limits: Limits) {
  const { accept, maxSize, multiple, current } = limits;
  if (!multiple && files.length > 1) {
    return { accepted: [], problems: ['Only one file can be added.'] };
  }

  const accepted: File[] = [];
  const problems: string[] = [];
  for (const file of files) {
    if (accept && !matchesType(file, accept)) {
      problems.push(`${file.name} is not an accepted type of file.`);
    } else if (maxSize !== undefined && file.size > maxSize) {
      problems.push(`${file.name} is larger than ${formatSize(maxSize)}.`);
    } else if (
      // A single file is replaced, also by the same one.
      multiple &&
      [...current, ...accepted].some((other) => isSameFile(file, other))
    ) {
      problems.push(`${file.name} is already in the list.`);
    } else {
      accepted.push(file);
    }
  }
  return { accepted, problems };
}

/** Compares what the browser knows without reading the files. */
function isSameFile(a: File, b: File) {
  return (
    a.name === b.name && a.size === b.size && a.lastModified === b.lastModified
  );
}

/** Reads the `accept` attribute of HTML, such as ".pdf, image/*". */
function matchesType(file: File, accept: string): boolean {
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  const patterns = accept
    .toLowerCase()
    .split(',')
    .map((pattern) => pattern.trim())
    .filter(Boolean);

  return patterns.some((pattern) => {
    if (pattern.startsWith('.')) return name.endsWith(pattern);
    if (pattern === '*/*') return true;
    if (pattern.endsWith('/*')) return type.startsWith(pattern.slice(0, -1));
    return type === pattern;
  });
}
