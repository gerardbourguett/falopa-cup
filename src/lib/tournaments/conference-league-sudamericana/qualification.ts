export type QualificationStatus = 'confirmed' | 'provisional';

export interface QualifiedClub {
  clubId: string;
  name: string;
  leaguePosition?: number;
  points?: number;
  status: QualificationStatus;
  route?: 'league-table' | 'second-division-champion';
  routeLabel?: string;
}

export interface CountryQualification {
  country: string;
  slots: number;
  status: QualificationStatus;
  note?: string;
  clubs: QualifiedClub[];
  reserves: string[];
  sources: { label: string; url: string }[];
}

export interface QualificationDocument {
  edition: number;
  cutoffDate: string;
  rebotados: { expected: number };
  countries: CountryQualification[];
}

export interface QualifiedClubView extends QualifiedClub {
  isSeed: boolean;
}

export interface CountryQualificationView extends Omit<CountryQualification, 'clubs'> {
  clubs: QualifiedClubView[];
  openSlots: number;
}

/**
 * Orders a country's clubs by league position. A club that did not come
 * from the top-division table (no position) ranks below every club that did.
 */
export function sortByLeaguePosition<T extends { leaguePosition?: number }>(clubs: T[]): T[] {
  return [...clubs].sort((a, b) => (a.leaguePosition ?? Infinity) - (b.leaguePosition ?? Infinity));
}

/** The country's seed is its best-ranked club in the league table. */
export function getCountrySeed<T extends { leaguePosition?: number }>(clubs: T[]): T | undefined {
  return sortByLeaguePosition(clubs)[0];
}

export function buildCountryView(country: CountryQualification): CountryQualificationView {
  const sorted = sortByLeaguePosition(country.clubs);
  const seed = sorted[0];
  return {
    ...country,
    clubs: sorted.map((club) => ({ ...club, isSeed: club === seed })),
    openSlots: Math.max(0, country.slots - country.clubs.length),
  };
}

export function summarizeQualification(doc: QualificationDocument) {
  const countries = doc.countries.map(buildCountryView);
  const clubs = countries.flatMap((country) => country.clubs);
  const baseSlots = countries.reduce((sum, country) => sum + country.slots, 0);
  return {
    countries,
    baseSlots,
    totalSlots: baseSlots + doc.rebotados.expected,
    confirmed: clubs.filter((club) => club.status === 'confirmed').length,
    provisional: clubs.filter((club) => club.status === 'provisional').length,
    openSlots: countries.reduce((sum, country) => sum + country.openSlots, 0),
    seeds: countries.map((country) => country.clubs.find((club) => club.isSeed)).filter(Boolean) as QualifiedClubView[],
  };
}

/** Problems that would make the published list inconsistent. */
export function qualificationIssues(doc: QualificationDocument): string[] {
  const issues: string[] = [];
  const seen = new Set<string>();
  for (const country of doc.countries) {
    if (country.clubs.length > country.slots) {
      issues.push(`${country.country}: ${country.clubs.length} clubes para ${country.slots} cupos`);
    }
    if (country.status === 'confirmed' && country.clubs.some((club) => club.status !== 'confirmed')) {
      issues.push(`${country.country}: país confirmado con clubes provisorios`);
    }
    for (const club of country.clubs) {
      if (seen.has(club.clubId)) issues.push(`${club.clubId}: club repetido`);
      seen.add(club.clubId);
      if (!club.clubId.startsWith(`${country.country.toLowerCase()}-`)) {
        issues.push(`${club.clubId}: el prefijo no coincide con ${country.country}`);
      }
    }
  }
  return issues;
}
