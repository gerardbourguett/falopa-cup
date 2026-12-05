import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  computeNewHolder,
  getCurrentReign,
  getCurrentHolder,
  getHolderChain,
  resolveClub,
  type MatchEntry,
  type ClubData,
} from './tournament';

describe('distinct title transfer rules', () => {
  it.each([
    [2, 1, undefined, undefined, 'holder', 'challenger'],
    [0, 1, undefined, undefined, 'challenger', 'holder'],
    [1, 1, undefined, undefined, 'holder', 'holder'],
    [0, 0, 8, 7, 'holder', 'challenger'],
    [0, 0, 2, 4, 'challenger', 'holder'],
  ])('resolves %s–%s (%s–%s penalties) for each cup', (gf, ga, ph, pc, falopa, redacted) => {
    expect(computeNewHolder('falopa-cup', 'holder', 'challenger', gf, ga, ph, pc)).toBe(falopa);
    expect(computeNewHolder('copa-pablo-milad', 'holder', 'challenger', gf, ga, ph, pc)).toBe(redacted);
  });

  it('tracks both holders through the verified September–November results', () => {
    const load = (cup: string): MatchEntry[] => JSON.parse(readFileSync(
      new URL(`../content/${cup}/2026.json`, import.meta.url), 'utf8',
    )).matches;
    const falopa = load('falopa-cup');
    const redacted = load('copa-pablo-milad');
    expect(falopa.find((m) => m.date === '2026-09-29')).toMatchObject({
      holderId: 'colo-colo', scoreHolder: 1, scoreChallenger: 0, newHolderId: 'colo-colo',
    });
    expect(redacted.filter((m) => m.date >= '2026-09-30' && m.status !== 'pending')).toMatchObject([
      { date: '2026-09-30', scoreHolder: 0, scoreChallenger: 1, newHolderId: 'union-san-felipe' },
      { date: '2026-10-04', scoreHolder: 0, scoreChallenger: 2, newHolderId: 'union-san-felipe' },
      { date: '2026-10-12', scoreHolder: 0, scoreChallenger: 4, newHolderId: 'union-san-felipe' },
      { date: '2026-10-18', scoreHolder: 2, scoreChallenger: 2, newHolderId: 'union-san-felipe' },
      { date: '2026-10-24', scoreHolder: 1, scoreChallenger: 3, newHolderId: 'union-san-felipe' },
      { date: '2026-11-15', scoreHolder: 3, scoreChallenger: 4, newHolderId: 'union-san-felipe' },
    ]);
    for (const [cup, entries] of [['falopa-cup', falopa], ['copa-pablo-milad', redacted]] as const) {
      for (const m of entries.filter((m) => m.type === 'match' && m.status !== 'pending' && m.date >= '2026-09-22')) {
        expect(m.newHolderId).toBe(computeNewHolder(cup, m.holderId!, m.challengerId!,
          m.scoreHolder!, m.scoreChallenger!, m.penalties?.holder, m.penalties?.challenger));
      }
    }
    // Colo Colo's 2-5 loss at Coquimbo on 11 Oct moves the Falopa title; San Felipe
    // loses 0-4 at Rangers on 12 Oct, which in REDACTED keeps the title with the holder.
    expect(falopa.find((m) => m.date === '2026-10-11')).toMatchObject({
      holderId: 'colo-colo', challengerId: 'coquimbo-unido', scoreHolder: 2, scoreChallenger: 5,
      newHolderId: 'coquimbo-unido',
    });
    expect(getCurrentReign(falopa)).toMatchObject({ holderId: 'nublense', since: '2026-11-21' });
    expect(getCurrentReign(redacted)).toMatchObject({ holderId: 'union-san-felipe', since: '2026-09-26' });
    // The suspended Colo Colo–Puerto Montt resumption is no longer a title match.
    expect(falopa.find((m) => m.date === '2026-10-20' && m.holderId === 'colo-colo')).toBeUndefined();
    // Ñublense takes the title on 25 Oct and loses it to O'Higgins on 31 Oct.
    expect(falopa.find((m) => m.date === '2026-10-25')).toMatchObject({
      holderId: 'coquimbo-unido', challengerId: 'nublense', scoreHolder: 1, scoreChallenger: 2, newHolderId: 'nublense',
    });
    expect(falopa.find((m) => m.date === '2026-10-31')).toMatchObject({
      holderId: 'nublense', challengerId: 'ohiggins', scoreHolder: 0, scoreChallenger: 1, newHolderId: 'ohiggins',
    });
    expect(falopa.find((m) => m.date === '2026-11-08')).toMatchObject({
      holderId: 'ohiggins', challengerId: 'universidad-de-concepcion', scoreHolder: 2, scoreChallenger: 3,
      newHolderId: 'universidad-de-concepcion',
    });
    expect(falopa.find((m) => m.date === '2026-11-21')).toMatchObject({
      holderId: 'universidad-de-concepcion', challengerId: 'nublense',
      scoreHolder: 2, scoreChallenger: 3, newHolderId: 'nublense',
    });
    expect(falopa.find((m) => m.date === '2026-11-29')).toMatchObject({
      holderId: 'nublense', challengerId: 'cobresal', scoreHolder: 2, scoreChallenger: 0, newHolderId: 'nublense',
    });
    expect(falopa.find((m) => m.date === '2026-12-05')).toMatchObject({
      holderId: 'nublense', challengerId: 'huachipato', scoreHolder: 1, scoreChallenger: 1, newHolderId: 'nublense',
    });
    expect(falopa.filter((m) => m.status === 'pending')).toEqual([]);
    expect(getCurrentHolder(falopa)?.holderId).toBe('nublense');
    expect(redacted.find((m) => m.date === '2026-10-18')).toMatchObject({
      scoreHolder: 2, scoreChallenger: 2, newHolderId: 'union-san-felipe',
    });
    expect(redacted.find((m) => m.date === '2026-11-15')).toMatchObject({
      holderId: 'union-san-felipe', challengerId: 'union-espanola',
      scoreHolder: 3, scoreChallenger: 4, newHolderId: 'union-san-felipe',
    });
    expect(redacted.filter((m) => m.status === 'pending')).toEqual([]);
    expect(getCurrentHolder(redacted)?.holderId).toBe('union-san-felipe');
  });
});

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const seeding = (holderId: string, date = '2025-01-01'): MatchEntry => ({
  type: 'seeding',
  date,
  holderId,
  reason: 'Seeding',
  newHolderId: holderId,
});

const match = (
  holderId: string,
  challengerId: string,
  scoreHolder: number,
  scoreChallenger: number,
  newHolderId: string,
  date = '2025-06-01',
  competition = 'Liga de Primera · Fecha 1'
): MatchEntry => ({
  type: 'match',
  date,
  holderId,
  challengerId,
  scoreHolder,
  scoreChallenger,
  newHolderId,
  competition,
});

const pendingMatch = (
  holderId: string,
  challengerId: string,
  date = '2025-06-08',
  competition = 'Liga de Primera · Fecha 2'
): MatchEntry => ({
  type: 'match',
  status: 'pending',
  date,
  holderId,
  challengerId,
  competition,
});

const clubs: ClubData[] = [
  { id: 'coqu', name: 'Coquimbo Unido', shortName: 'CQU', stadium: 'La Punta', logo: '' },
  { id: 'udec', name: 'Universidad de Concepción', shortName: 'UDC', stadium: 'Ester Roa', logo: '' },
  { id: 'nuble', name: 'Ñublense', shortName: 'ÑUB', stadium: 'Nelson Oyarzún', logo: '' },
];

// ─── getCurrentHolder ─────────────────────────────────────────────────────────

describe('getCurrentHolder', () => {
  it('returns null for empty list', () => {
    expect(getCurrentHolder([])).toBeNull();
  });

  it('returns holder from seeding when no matches', () => {
    const result = getCurrentHolder([seeding('coqu')]);
    expect(result?.holderId).toBe('coqu');
  });

  it('returns the last newHolderId chronologically', () => {
    const matches: MatchEntry[] = [
      seeding('coqu', '2025-01-01'),
      match('coqu', 'udec', 0, 1, 'udec', '2025-03-01'),
      match('udec', 'nuble', 0, 1, 'nuble', '2025-04-01'),
    ];
    expect(getCurrentHolder(matches)?.holderId).toBe('nuble');
  });

  it('ignores order in input — always uses latest date', () => {
    const matches: MatchEntry[] = [
      match('udec', 'nuble', 0, 1, 'nuble', '2025-04-01'),
      seeding('coqu', '2025-01-01'),
      match('coqu', 'udec', 0, 1, 'udec', '2025-03-01'),
    ];
    expect(getCurrentHolder(matches)?.holderId).toBe('nuble');
  });

  it('holder wins — retains title', () => {
    const matches: MatchEntry[] = [
      seeding('coqu', '2025-01-01'),
      match('coqu', 'udec', 2, 0, 'coqu', '2025-03-01'),
    ];
    expect(getCurrentHolder(matches)?.holderId).toBe('coqu');
  });

  it('ignores pending matches when determining the current holder', () => {
    const matches: MatchEntry[] = [
      seeding('coqu', '2025-01-01'),
      match('coqu', 'udec', 0, 1, 'udec', '2025-03-01'),
      pendingMatch('udec', 'nuble', '2025-03-08'),
    ];

    expect(getCurrentHolder(matches)?.holderId).toBe('udec');
  });
});

// ─── getCurrentReign ──────────────────────────────────────────────────────────

describe('getCurrentReign', () => {
  it('returns null for empty list', () => {
    expect(getCurrentReign([])).toBeNull();
  });

  it('keeps the original reign start when current holder defended later', () => {
    const matches: MatchEntry[] = [
      seeding('coqu', '2025-01-01'),
      match('coqu', 'udec', 0, 1, 'udec', '2025-02-01'),
      match('udec', 'nuble', 2, 1, 'udec', '2025-03-30'),
    ];

    const reign = getCurrentReign(matches);

    expect(reign?.holderId).toBe('udec');
    expect(reign?.since).toBe('2025-02-01');
    expect(reign?.match.date).toBe('2025-03-30');
  });

  it('uses seeding date when no title change happened', () => {
    const matches: MatchEntry[] = [
      seeding('coqu', '2025-01-01'),
      match('coqu', 'udec', 2, 0, 'coqu', '2025-03-01'),
    ];

    const reign = getCurrentReign(matches);

    expect(reign?.holderId).toBe('coqu');
    expect(reign?.since).toBe('2025-01-01');
  });
});

// ─── getHolderChain ───────────────────────────────────────────────────────────

describe('getHolderChain', () => {
  it('returns empty array for empty input', () => {
    expect(getHolderChain([])).toEqual([]);
  });

  it('single seeding produces one entry with until=null', () => {
    const chain = getHolderChain([seeding('coqu', '2025-01-01')]);
    expect(chain).toHaveLength(1);
    expect(chain[0].holderId).toBe('coqu');
    expect(chain[0].until).toBeNull();
  });

  it('consecutive wins by same holder = single chain entry', () => {
    const matches: MatchEntry[] = [
      seeding('coqu', '2025-01-01'),
      match('coqu', 'udec', 2, 0, 'coqu', '2025-03-01'),
      match('coqu', 'nuble', 3, 1, 'coqu', '2025-04-01'),
    ];
    const chain = getHolderChain(matches);
    expect(chain).toHaveLength(1);
    expect(chain[0].holderId).toBe('coqu');
    expect(chain[0].until).toBeNull();
  });

  it('title change creates two entries', () => {
    const matches: MatchEntry[] = [
      seeding('coqu', '2025-01-01'),
      match('coqu', 'udec', 0, 1, 'udec', '2025-03-01'),
    ];
    const chain = getHolderChain(matches);
    expect(chain).toHaveLength(2);
    expect(chain[0].holderId).toBe('coqu');
    expect(chain[0].until).not.toBeNull();
    expect(chain[1].holderId).toBe('udec');
    expect(chain[1].until).toBeNull();
  });

  it('multiple title changes = correct chain length', () => {
    const matches: MatchEntry[] = [
      seeding('coqu', '2025-01-01'),
      match('coqu', 'udec', 0, 1, 'udec', '2025-02-01'),
      match('udec', 'nuble', 0, 1, 'nuble', '2025-03-01'),
      match('nuble', 'coqu', 0, 1, 'coqu', '2025-04-01'),
    ];
    const chain = getHolderChain(matches);
    expect(chain).toHaveLength(4);
    expect(chain.map((e) => e.holderId)).toEqual(['coqu', 'udec', 'nuble', 'coqu']);
    expect(chain[3].until).toBeNull();
  });

  it('uses stored newHolderId rather than inferring a transfer from the score', () => {
    const matches: MatchEntry[] = [
      seeding('coqu', '2025-01-01'),
      // This helper trusts the stored decision; cup rules are checked separately.
      match('coqu', 'udec', 2, 0, 'coqu', '2025-03-01'),
    ];
    const chain = getHolderChain(matches);
    expect(chain).toHaveLength(1);
    expect(chain[0].holderId).toBe('coqu');
  });

  it('ignores pending matches when building the holder chain', () => {
    const matches: MatchEntry[] = [
      seeding('coqu', '2025-01-01'),
      match('coqu', 'udec', 0, 1, 'udec', '2025-02-01'),
      pendingMatch('udec', 'nuble', '2025-02-08'),
    ];

    const chain = getHolderChain(matches);

    expect(chain).toHaveLength(2);
    expect(chain[1].holderId).toBe('udec');
    expect(chain[1].until).toBeNull();
  });
});

// ─── resolveClub ─────────────────────────────────────────────────────────────

describe('resolveClub', () => {
  it('resolves exact match', () => {
    expect(resolveClub('Coquimbo Unido', clubs)).toEqual({ id: 'coqu' });
  });

  it('resolves normalized match (strips accents)', () => {
    // "Ñublense" → "nublense" matches "Ñublense"
    expect(resolveClub('Nublense', clubs)).toEqual({ id: 'nuble' });
  });

  it('resolves via substring when input contains club name', () => {
    expect(resolveClub('Club Universidad de Concepción', clubs)).toEqual({ id: 'udec' });
  });

  it('resolves via substring when club name contains input', () => {
    expect(resolveClub('Coquimbo', clubs)).toEqual({ id: 'coqu' });
  });

  it('returns null id with unresolvedName for unknown club', () => {
    const result = resolveClub('Deportes Fantasma FC', clubs);
    expect(result.id).toBeNull();
    expect(result.unresolvedName).toBe('Deportes Fantasma FC');
  });

  it('does not substring-match strings shorter than 4 chars', () => {
    const result = resolveClub('UCo', clubs);
    expect(result.id).toBeNull();
  });
});
