#!/usr/bin/env node
import { access, readdir, readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateSemifinalIntegrity, type SemifinalWindowDocument } from '../src/lib/tournaments/conference-league-sudamericana/semifinals';
import { validateFinalIntegrity, type FinalWindowDocument } from '../src/lib/tournaments/conference-league-sudamericana/finals';
import {
  validateConferenceIntegrity,
  validateTournamentIntegrity,
  validateQuarterfinalIntegrity,
  type QuarterfinalWindowDocument,
  type KnockoutDocument,
  type RoundOf16Evidence,
  type ConferenceClubsDocument,
  type ConferenceGroupsDocument,
  type ConferenceStageDocument,
  type ConferenceWindowCutDocument,
  type TournamentFileInput,
} from '../src/lib/validation/content-integrity';
import { conferenceDocumentLayoutIssues } from '../src/lib/tournaments/conference-league-sudamericana/content';
import { qualificationIssues, type QualificationDocument } from '../src/lib/tournaments/conference-league-sudamericana/qualification';

const PROJECT_ROOT = resolve(fileURLToPath(import.meta.url), '../..');

type JsonObject = Record<string, unknown>;

async function readJson(fullPath: string): Promise<JsonObject> {
  const raw = await readFile(fullPath, 'utf-8');
  return JSON.parse(raw) as JsonObject;
}

async function publicFileExists(publicPath: string): Promise<boolean> {
  try {
    await access(join(PROJECT_ROOT, 'public', publicPath.replace(/^\//, '')));
    return true;
  } catch {
    return false;
  }
}

async function loadClubs(): Promise<{ ids: Set<string>; issues: string[] }> {
  const clubsDir = join(PROJECT_ROOT, 'src', 'content', 'clubs');
  const clubFiles = (await readdir(clubsDir)).filter((file) => file.endsWith('.json'));
  const ids = new Set<string>();
  const issues: string[] = [];

  for (const file of clubFiles) {
    const json = await readJson(join(clubsDir, file));
    if (typeof json.id === 'string') ids.add(json.id);
    if (typeof json.logo === 'string' && !(await publicFileExists(json.logo))) {
      issues.push(`clubs/${file}: logo=${json.logo} no existe en public/`);
    }
  }

  return { ids, issues };
}

async function loadTournamentFiles(tournament: 'falopa-cup' | 'copa-pablo-milad'): Promise<TournamentFileInput[]> {
  const dir = join(PROJECT_ROOT, 'src', 'content', tournament);
  const files = (await readdir(dir)).filter((file) => file.endsWith('.json'));

  const result: TournamentFileInput[] = [];

  for (const file of files) {
    const json = await readJson(join(dir, file));
    if (Array.isArray(json.matches)) {
      result.push({
        path: `${tournament}/${file}`,
        initialHolderId: json.initialHolderId,
        initialHolderDate: json.initialHolderDate,
        matches: json.matches as Array<Record<string, unknown>>,
      });
    }
  }

  return result;
}

interface ConferenceFile {
  file: string;
  data: JsonObject;
}

async function loadConferenceFiles(): Promise<ConferenceFile[]> {
  const conferenceDir = join(PROJECT_ROOT, 'src', 'content', 'conference-league-sudamericana');
  const files = (await readdir(conferenceDir)).filter((file) => file.endsWith('.json')).sort();
  return Promise.all(files.map(async (file) => ({ file, data: await readJson(join(conferenceDir, file)) })));
}

function pickConferenceDocuments(files: ConferenceFile[], edition: number) {
  const byKind = <T>(kind: string) => files.find((entry) => entry.data.kind === kind && entry.data.edition === edition)?.data as T | undefined ?? null;
  return {
    clubsDoc: byKind<ConferenceClubsDocument>('clubs'),
    stageDoc: byKind<ConferenceStageDocument>('stage'),
    groupsDoc: byKind<ConferenceGroupsDocument>('groups'),
    windowCutDoc: byKind<ConferenceWindowCutDocument>('window-cut'),
    qfWindowDoc: byKind<QuarterfinalWindowDocument>('qf-window'),
    sfWindowDoc: byKind<SemifinalWindowDocument>('sf-window'),
    fWindowDoc: byKind<FinalWindowDocument>('f-window'),
    knockoutDoc: byKind<KnockoutDocument>('knockout'),
    r16Sources: byKind<{ matchSources: RoundOf16Evidence[] }>('r16-window')?.matchSources ?? null,
    qualificationDoc: byKind<QualificationDocument>('qualification'),
  };
}

const eventIdFromSource = (source: RoundOf16Evidence) => source.sourceUrl?.match(/#id:(\d+)/)?.[1];

function validateConferenceEdition(conference: ReturnType<typeof pickConferenceDocuments>): string[] {
  const issues: string[] = [];
  if (conference.qualificationDoc) {
    issues.push(...qualificationIssues(conference.qualificationDoc).map((issue) => `conference/qualification: ${issue}`));
  }
  if (conference.qfWindowDoc) {
    if (!conference.knockoutDoc || !conference.r16Sources) {
      issues.push('conference/qf-window: Missing knockout or R16 sources.');
    } else {
      issues.push(...validateQuarterfinalIntegrity(conference.qfWindowDoc, conference.knockoutDoc, conference.r16Sources));
    }
  }
  const usedEventIds = (...windows: Array<{ clubs: Array<{ fixtures: Array<{ eventId?: number }> }> }>) => new Set<number>([
    ...(conference.r16Sources ?? []).map(eventIdFromSource).filter((id): id is string => id !== undefined).map(Number),
    ...windows.flatMap((window) => window.clubs.flatMap((club) => club.fixtures.flatMap((fixture) => fixture.eventId ?? []))),
  ]);
  if (conference.sfWindowDoc) {
    if (!conference.knockoutDoc || !conference.qfWindowDoc || !conference.r16Sources) {
      issues.push('conference/sf-window: Missing knockout or previous phase sources.');
    } else {
      issues.push(...validateSemifinalIntegrity(conference.sfWindowDoc, conference.knockoutDoc, usedEventIds(conference.qfWindowDoc)));
    }
  }
  if (conference.fWindowDoc) {
    if (!conference.knockoutDoc || !conference.sfWindowDoc || !conference.qfWindowDoc || !conference.r16Sources) {
      issues.push('conference/f-window: Missing knockout or previous phase sources.');
    } else {
      issues.push(...validateFinalIntegrity(conference.fWindowDoc, conference.knockoutDoc, usedEventIds(conference.qfWindowDoc, conference.sfWindowDoc)));
    }
  }
  const finalRound = conference.knockoutDoc?.rounds.find((round) => round.id === 'KO-F');
  if (!conference.fWindowDoc && finalRound && (finalRound.status !== 'planned' || finalRound.ties.some((tie) => tie.winnerClubId || tie.scoreA !== undefined || tie.scoreB !== undefined))) {
    issues.push('conference/f-window: A started final or any champion requires the final window document.');
  }
  const semifinalRound = conference.knockoutDoc?.rounds.find((round) => round.id === 'KO-SF');
  if (!conference.sfWindowDoc && semifinalRound && (semifinalRound.status !== 'planned' || semifinalRound.ties.some((tie) => tie.winnerClubId || tie.scoreA !== undefined || tie.scoreB !== undefined))) {
    issues.push('conference/sf-window: A started semifinal round or any semifinal winner requires the semifinal window document.');
  }
  if (conference.knockoutDoc) {
    const rounds = conference.knockoutDoc.rounds;
    const expected = rounds.every((round) => round.status === 'completed') ? 'completed'
      : rounds.every((round) => round.status === 'planned') ? 'planned' : 'in-progress';
    if (conference.knockoutDoc.status !== expected) {
      issues.push(`conference/knockout: status=${conference.knockoutDoc.status} no coincide con sus rondas (debería ser ${expected})`);
    }
  }
  // Una edición que solo tiene nómina de clasificados todavía no empezó: no exige el resto.
  const started = Object.entries(conference).some(([key, doc]) => key !== 'qualificationDoc' && doc !== null);
  if (started) {
    if (!conference.clubsDoc || !conference.stageDoc || !conference.groupsDoc) {
      issues.push('conference: faltan documentos mínimos (clubs/stage/groups)');
    } else {
      issues.push(...validateConferenceIntegrity(conference.clubsDoc, conference.stageDoc, conference.groupsDoc, conference.windowCutDoc));
    }
  }
  return issues;
}

async function validateConference(publicLogoExists: (logo: string) => Promise<boolean>): Promise<string[]> {
  const files = await loadConferenceFiles();
  const issues = conferenceDocumentLayoutIssues(files);
  const editions = [...new Set(files.map(({ data }) => data.edition).filter((edition): edition is number => typeof edition === 'number'))];
  for (const edition of editions.sort()) {
    const docs = pickConferenceDocuments(files, edition);
    issues.push(...validateConferenceEdition(docs).map((issue) => `[${edition}] ${issue}`));
    for (const seed of docs.clubsDoc?.seeds ?? []) {
      const logo = (seed as { logo?: unknown }).logo;
      if (typeof logo === 'string' && !(await publicLogoExists(logo))) {
        issues.push(`[${edition}] conference/clubs: ${seed.clubId} logo=${logo} no existe en public/`);
      }
    }
  }
  return issues;
}

async function main() {
  const { ids: clubIds, issues: clubIssues } = await loadClubs();

  const tournamentFiles = [
    ...(await loadTournamentFiles('falopa-cup')),
    ...(await loadTournamentFiles('copa-pablo-milad')),
  ];

  const issues = [...clubIssues, ...validateTournamentIntegrity(tournamentFiles, clubIds)];

  issues.push(...(await validateConference(publicFileExists)));

  if (issues.length > 0) {
    process.stderr.write('❌ Content integrity check failed:\n');
    for (const issue of issues) {
      process.stderr.write(`  - ${issue}\n`);
    }
    process.exit(1);
  }

  process.stdout.write('✅ Content integrity check passed.\n');
}

main().catch((err) => {
  process.stderr.write(`Unexpected error in validate-content: ${String(err)}\n`);
  process.exit(1);
});
