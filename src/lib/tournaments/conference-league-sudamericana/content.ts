/**
 * Every Conference document is one JSON per edition and kind
 * (`2026-clubs.json`, `2027-qualification.json`, …). Pages must pick documents
 * by kind AND edition: with several editions loaded, a lookup by kind alone
 * returns whichever file the loader read first.
 */
export interface ConferenceDocumentBase {
  kind: string;
  edition: number;
}

export function getConferenceDoc<T extends ConferenceDocumentBase, K extends T['kind']>(
  entries: ReadonlyArray<{ data: T }>,
  kind: K,
  edition: number,
): Extract<T, { kind: K }> | undefined {
  return entries.find((entry) => entry.data.kind === kind && entry.data.edition === edition)?.data as
    Extract<T, { kind: K }> | undefined;
}

/** Editions that have a document of this kind, newest first. */
export function getConferenceEditions<T extends ConferenceDocumentBase>(
  entries: ReadonlyArray<{ data: T }>,
  kind: T['kind'],
): number[] {
  return [...new Set(entries.filter((entry) => entry.data.kind === kind).map((entry) => entry.data.edition))]
    .sort((a, b) => b - a);
}

/** Issues with the one-document-per-edition-and-kind convention, keyed by file name. */
export function conferenceDocumentLayoutIssues(files: ReadonlyArray<{ file: string; data: Partial<ConferenceDocumentBase> }>): string[] {
  const issues: string[] = [];
  const seen = new Map<string, string>();
  for (const { file, data } of files) {
    if (typeof data.kind !== 'string' || typeof data.edition !== 'number') {
      issues.push(`conference/${file}: falta kind o edition`);
      continue;
    }
    const expected = `${data.edition}-${data.kind}.json`;
    if (file !== expected) issues.push(`conference/${file}: el archivo debería llamarse ${expected}`);
    const key = `${data.edition}/${data.kind}`;
    const previous = seen.get(key);
    if (previous) issues.push(`conference/${file}: ya existe un documento ${data.kind} ${data.edition} (${previous})`);
    else seen.set(key, file);
  }
  return issues;
}
