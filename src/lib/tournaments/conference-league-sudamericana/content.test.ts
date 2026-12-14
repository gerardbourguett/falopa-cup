import { describe, expect, it } from 'vitest';
import { conferenceDocumentLayoutIssues, getConferenceDoc, getConferenceEditions } from './content';

type Doc =
  | { kind: 'clubs'; edition: number; seeds: string[] }
  | { kind: 'qualification'; edition: number; cutoffDate: string };

const entries: Array<{ data: Doc }> = [
  { data: { kind: 'qualification', edition: 2027, cutoffDate: '2026-12-10' } },
  { data: { kind: 'clubs', edition: 2027, seeds: ['b'] } },
  { data: { kind: 'clubs', edition: 2026, seeds: ['a'] } },
];

describe('getConferenceDoc', () => {
  it('picks the document of the requested edition, not the first of its kind', () => {
    expect(getConferenceDoc(entries, 'clubs', 2026)?.seeds).toEqual(['a']);
    expect(getConferenceDoc(entries, 'clubs', 2027)?.seeds).toEqual(['b']);
  });

  it('returns undefined when the edition has no document of that kind', () => {
    expect(getConferenceDoc(entries, 'qualification', 2026)).toBeUndefined();
  });
});

describe('getConferenceEditions', () => {
  it('lists editions with that kind, newest first', () => {
    expect(getConferenceEditions(entries, 'clubs')).toEqual([2027, 2026]);
    expect(getConferenceEditions(entries, 'qualification')).toEqual([2027]);
  });
});

describe('conferenceDocumentLayoutIssues', () => {
  it('accepts one <edition>-<kind>.json per edition and kind', () => {
    expect(conferenceDocumentLayoutIssues([
      { file: '2026-clubs.json', data: { kind: 'clubs', edition: 2026 } },
      { file: '2027-clubs.json', data: { kind: 'clubs', edition: 2027 } },
    ])).toEqual([]);
  });

  it('flags misnamed files and duplicated documents', () => {
    const issues = conferenceDocumentLayoutIssues([
      { file: '2027-clubs.json', data: { kind: 'clubs', edition: 2027 } },
      { file: 'clubs-2027.json', data: { kind: 'clubs', edition: 2027 } },
      { file: 'x.json', data: {} },
    ]);
    expect(issues).toEqual([
      'conference/clubs-2027.json: el archivo debería llamarse 2027-clubs.json',
      'conference/clubs-2027.json: ya existe un documento clubs 2027 (2027-clubs.json)',
      'conference/x.json: falta kind o edition',
    ]);
  });
});
