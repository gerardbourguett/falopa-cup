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

const PROJECT_ROOT = resolve(fileURLToPath(import.meta.url), '../..');

type JsonObject = Record<string, unknown>;

async function readJson(fullPath: string): Promise<JsonObject> {
  const raw = await readFile(fullPath, 'utf-8');
  return JSON.parse(raw) as JsonObject;
}

async function loadClubs(): Promise<{ ids: Set<string>; issues: string[] }> {
  const clubsDir = join(PROJECT_ROOT, 'src', 'content', 'clubs');
  const clubFiles = (await readdir(clubsDir)).filter((file) => file.endsWith('.json'));
  const ids = new Set<string>();
  const issues: string[] = [];

  for (const file of clubFiles) {
    const json = await readJson(join(clubsDir, file));
    if (typeof json.id === 'string') ids.add(json.id);
    if (typeof json.logo === 'string') {
      const logoPath = join(PROJECT_ROOT, 'public', json.logo.replace(/^\//, ''));
      try {
        await access(logoPath);
      } catch {
        issues.push(`clubs/${file}: logo=${json.logo} no existe en public/`);
      }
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

async function loadConferenceDocuments() {
  const conferenceDir = join(PROJECT_ROOT, 'src', 'content', 'conference-league-sudamericana');
  const files = (await readdir(conferenceDir)).filter((file) => file.endsWith('.json'));

  let clubsDoc: ConferenceClubsDocument | null = null;
  let stageDoc: ConferenceStageDocument | null = null;
  let groupsDoc: ConferenceGroupsDocument | null = null;
  let windowCutDoc: ConferenceWindowCutDocument | null = null;
  let qfWindowDoc: QuarterfinalWindowDocument | null = null;
  let sfWindowDoc: SemifinalWindowDocument | null = null;
  let fWindowDoc: FinalWindowDocument | null = null;
  let knockoutDoc: KnockoutDocument | null = null;
  let r16Sources: RoundOf16Evidence[] | null = null;

  for (const file of files) {
    const json = await readJson(join(conferenceDir, file));
    if (json.kind === 'clubs') clubsDoc = json as unknown as ConferenceClubsDocument;
    if (json.kind === 'stage') stageDoc = json as unknown as ConferenceStageDocument;
    if (json.kind === 'groups') groupsDoc = json as unknown as ConferenceGroupsDocument;
    if (json.kind === 'window-cut') windowCutDoc = json as unknown as ConferenceWindowCutDocument;
    if (json.kind === 'qf-window') qfWindowDoc = json as unknown as QuarterfinalWindowDocument;
    if (json.kind === 'sf-window') sfWindowDoc = json as unknown as SemifinalWindowDocument;
    if (json.kind === 'f-window') fWindowDoc = json as unknown as FinalWindowDocument;
    if (json.kind === 'knockout') knockoutDoc = json as unknown as KnockoutDocument;
    if (json.kind === 'r16-window') r16Sources = json.matchSources as RoundOf16Evidence[];
  }

  return { clubsDoc, stageDoc, groupsDoc, windowCutDoc, qfWindowDoc, sfWindowDoc, fWindowDoc, knockoutDoc, r16Sources };
}

async function main() {
  const { ids: clubIds, issues: clubIssues } = await loadClubs();

  const tournamentFiles = [
    ...(await loadTournamentFiles('falopa-cup')),
    ...(await loadTournamentFiles('copa-pablo-milad')),
  ];

  const issues = [...clubIssues, ...validateTournamentIntegrity(tournamentFiles, clubIds)];

  const conference = await loadConferenceDocuments();
  if (conference.qfWindowDoc) {
    if (!conference.knockoutDoc || !conference.r16Sources) {
      issues.push('conference/qf-window: Missing knockout or R16 sources.');
    } else {
      issues.push(...validateQuarterfinalIntegrity(conference.qfWindowDoc, conference.knockoutDoc, conference.r16Sources));
    }
  }
  if (conference.sfWindowDoc) {
    if (!conference.knockoutDoc || !conference.qfWindowDoc || !conference.r16Sources) {
      issues.push('conference/sf-window: Missing knockout or previous phase sources.');
    } else {
      const used = new Set([
        ...conference.r16Sources.map((source) => Number(source.sourceUrl?.match(/#id:(\d+)/)?.[1])),
        ...conference.qfWindowDoc.clubs.flatMap((club) => club.fixtures.map((fixture) => fixture.eventId ?? NaN)),
      ]);
      issues.push(...validateSemifinalIntegrity(conference.sfWindowDoc, conference.knockoutDoc, used));
    }
  }
  if (conference.fWindowDoc) {
    if (!conference.knockoutDoc || !conference.sfWindowDoc || !conference.qfWindowDoc || !conference.r16Sources) {
      issues.push('conference/f-window: Missing knockout or previous phase sources.');
    } else {
      const used = new Set([
        ...conference.r16Sources.map((source) => Number(source.sourceUrl?.match(/#id:(\d+)/)?.[1])),
        ...conference.qfWindowDoc.clubs.flatMap((club) => club.fixtures.map((fixture) => fixture.eventId ?? NaN)),
        ...conference.sfWindowDoc.clubs.flatMap((club) => club.fixtures.map((fixture) => fixture.eventId ?? NaN)),
      ]);
      issues.push(...validateFinalIntegrity(conference.fWindowDoc, conference.knockoutDoc, used));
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
  if (!conference.clubsDoc || !conference.stageDoc || !conference.groupsDoc) {
    issues.push('conference: faltan documentos mínimos (clubs/stage/groups) en src/content/conference-league-sudamericana');
  } else {
    issues.push(...validateConferenceIntegrity(conference.clubsDoc, conference.stageDoc, conference.groupsDoc, conference.windowCutDoc));
  }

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
