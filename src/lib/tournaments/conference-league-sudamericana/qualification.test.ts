import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  buildCountryView,
  getCountrySeed,
  qualificationIssues,
  summarizeQualification,
  type QualificationDocument,
} from './qualification';

const doc2027 = JSON.parse(
  readFileSync(new URL('../../../content/conference-league-sudamericana/2027-qualification.json', import.meta.url), 'utf8'),
) as QualificationDocument;

describe('conference qualification', () => {
  it('seeds the best-ranked league club, with second-division clubs last', () => {
    const clubs = [
      { name: 'Intermedia', leaguePosition: undefined },
      { name: 'Décimo', leaguePosition: 10 },
      { name: 'Octavo', leaguePosition: 8 },
    ];
    expect(getCountrySeed(clubs)?.name).toBe('Octavo');
    expect(getCountrySeed<{ name: string; leaguePosition?: number }>([{ name: 'Intermedia' }])?.name).toBe('Intermedia');
  });

  it('marks exactly one seed and counts open slots', () => {
    const view = buildCountryView({
      country: 'CL', slots: 3, status: 'provisional', reserves: [], sources: [],
      clubs: [
        { clubId: 'cl-b', name: 'B', leaguePosition: 11, status: 'provisional' },
        { clubId: 'cl-a', name: 'A', leaguePosition: 9, status: 'confirmed' },
      ],
    });
    expect(view.clubs.map((club) => [club.name, club.isSeed])).toEqual([['A', true], ['B', false]]);
    expect(view.openSlots).toBe(1);
  });

  it('flags inconsistent country entries', () => {
    expect(qualificationIssues({
      edition: 2027, cutoffDate: '2026-12-06', rebotados: { expected: 0 },
      countries: [{
        country: 'UY', slots: 1, status: 'confirmed', reserves: [], sources: [],
        clubs: [
          { clubId: 'uy-a', name: 'A', status: 'provisional' },
          { clubId: 'py-b', name: 'B', status: 'confirmed' },
        ],
      }],
    })).toEqual([
      'UY: 2 clubes para 1 cupos',
      'UY: país confirmado con clubes provisorios',
      'py-b: el prefijo no coincide con UY',
    ]);
  });

  it('keeps the 2027 list consistent: 27 base slots plus 27 rebotados', () => {
    expect(qualificationIssues(doc2027)).toEqual([]);
    const summary = summarizeQualification(doc2027);
    expect(summary.baseSlots).toBe(27);
    expect(summary.totalSlots).toBe(54);
    expect(summary.openSlots).toBe(0);
    expect(summary.confirmed + summary.provisional).toBe(27);
    expect(summary.seeds).toHaveLength(10);
  });

  it('gives Peru four slots and Paraguay its Intermedia champion', () => {
    const byCountry = new Map(doc2027.countries.map((country) => [country.country, country]));
    expect(byCountry.get('PE')?.slots).toBe(4);
    const paraguay = buildCountryView(byCountry.get('PY')!);
    expect(paraguay.clubs.at(-1)).toMatchObject({ name: 'Deportivo Santaní', isSeed: false });
    expect(paraguay.clubs[0]).toMatchObject({ name: '2 de Mayo', isSeed: true });
  });
});
