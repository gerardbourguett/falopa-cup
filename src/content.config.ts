import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { QUARTERFINAL_WINDOW, quarterfinalFixtureIssues, quarterfinalLocalDate, quarterfinalParticipantIssue, quarterfinalReportsHaveDistinctSources, selectQuarterfinalFixtures } from './lib/tournaments/conference-league-sudamericana';
import { SEMIFINAL_WINDOW_START, semifinalPlanIssues, semifinalResultIssues } from './lib/tournaments/conference-league-sudamericana/semifinals';
import { FINAL_WINDOW_START } from './lib/tournaments/conference-league-sudamericana/finals';
import { qualificationIssues } from './lib/tournaments/conference-league-sudamericana/qualification';

const matchSchema = z.object({
    type: z.enum(['seeding', 'match']),
    status: z.enum(['played', 'pending']).optional(),
    date: z.coerce.date(),
    competition: z.string().optional(),
    sourceUrl: z.string().url().optional(),
    reason: z.string().optional(),
    holderId: z.string().optional(),
    challengerId: z.string().optional(),
    scoreHolder: z.number().optional(),
    scoreChallenger: z.number().optional(),
    penalties: z.object({
        holder: z.number(),
        challenger: z.number(),
    }).optional(),
    newHolderId: z.string().optional(),
});

const tournamentSchema = z.object({
    year: z.number(),
    initialHolderId: z.string().min(1).optional(),
    initialHolderDate: z.coerce.date().optional(),
    branch: z.string().optional(),
    championReason: z.string().optional(),
    whatIf: z.array(matchSchema).optional(),
    matches: z.array(matchSchema),
});

const falopaCup = defineCollection({
    loader: glob({ base: './src/content/falopa-cup', pattern: '**/*.json' }),
    schema: tournamentSchema,
});

const copaPabloMilad = defineCollection({
    loader: glob({ base: './src/content/copa-pablo-milad', pattern: '**/*.json' }),
    schema: tournamentSchema,
});

const clubs = defineCollection({
    loader: glob({ base: './src/content/clubs', pattern: '**/*.json' }),
    schema: z.object({
        id: z.string(),
        name: z.string(),
        shortName: z.string(),
        stadium: z.string().optional(),
        logo: z.string().optional(),
    }),
});

const conferenceClubSeedSchema = z.object({
    clubId: z.string(),
    name: z.string(),
    country: z.string(),
    logo: z.string().optional(),
    entryType: z.enum(['base', 'libertadores-f1', 'libertadores-f2', 'sudamericana-f1']),
    conmebolRank: z.number().int().positive(),
    conmebolCoefficient: z.number().nonnegative().nullable().optional(),
    coefficientLabel: z.string().optional(),
    directToMainStage: z.boolean(),
    allocationCategory: z.enum([
        'league-direct',
        'coefficient-direct',
        'preliminary-pot-1',
        'preliminary-pot-2',
    ]),
    pot: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
});

const conferenceClubsSchema = z.object({
    kind: z.literal('clubs'),
    edition: z.number().int().positive(),
    seeds: z.array(conferenceClubSeedSchema),
});

const conferenceStageSchema = z.object({
    kind: z.literal('stage'),
    edition: z.number().int().positive(),
    directQualifiedIds: z.array(z.string()),
    preliminaryPot1Ids: z.array(z.string()).length(21),
    preliminaryPot2Ids: z.array(z.string()).length(21),
    preliminaryTies: z.array(z.object({
        id: z.string(),
        clubAId: z.string(),
        clubBId: z.string(),
        winnerClubId: z.string(),
        scoreA: z.number(),
        scoreB: z.number(),
        resolvedBy: z.enum(['fantasy-score', 'card-deductions', 'goals-for', 'away-condition', 'conmebol-rank', 'administrative']),
    })),
    mainStageQualifiedIds: z.array(z.string()),
});

const conferenceOfficialMatchSourceSchema = z.object({
    id: z.string(),
    clubId: z.string(),
    roundId: z.string(),
    windowStart: z.coerce.date(),
    windowEnd: z.coerce.date(),
    sourceCompetitionType: z.enum(['local-league', 'local-cup', 'conmebol', 'friendly']),
    sourceCompetition: z.string(),
    sourceDate: z.coerce.date(),
    sourceUrl: z.string().url().optional(),
    homeClub: z.string(),
    awayClub: z.string(),
    goalsFor: z.number().nullable().optional(),
    goalsAgainst: z.number().nullable().optional(),
    yellowCards: z.number().int().nonnegative().nullable().optional(),
    redCards: z.number().int().nonnegative().nullable().optional(),
    isHome: z.boolean(),
    counted: z.boolean(),
    status: z.enum(['played', 'scheduled', 'tbd']).optional(),
});

const conferenceGroupsSchema = z.object({
    kind: z.literal('groups'),
    edition: z.number().int().positive(),
    groups: z.array(z.object({
        group: z.string(),
        clubIds: z.array(z.string()),
    })),
    roundWindows: z.array(z.object({
        roundId: z.string(),
        windowStart: z.coerce.date(),
        windowEnd: z.coerce.date(),
        extendedWindowEnd: z.coerce.date(),
        clubsWithoutSecondMatch: z.array(z.object({
            clubId: z.string(),
            reason: z.string(),
            sourceUrl: z.string().url().optional(),
        })).optional(),
        fixture: z.array(z.object({
            group: z.string(),
            club1Id: z.string(),
            club2Id: z.string(),
        })).optional(),
        windowMatchSources: z.array(conferenceOfficialMatchSourceSchema),
        fantasyScores: z.array(z.object({
            clubId: z.string(),
            roundId: z.string(),
            sourceMatchId: z.string(),
            basePoints: z.number(),
            bonusPoints: z.number(),
            penaltyPoints: z.number(),
            total: z.number(),
            explanation: z.string(),
        })),
    })),
    standings: z.array(z.object({
        group: z.string(),
        clubId: z.string(),
        played: z.number().int(),
        wins: z.number().int(),
        draws: z.number().int(),
        losses: z.number().int(),
        points: z.number().int(),
        fantasyFor: z.number(),
        fantasyAgainst: z.number(),
        fantasyDiff: z.number(),
        goalsFor: z.number().int(),
        goalsAgainst: z.number().int(),
        awayBonusWins: z.number().int(),
    })).optional(),
});

// Ventana de octavos: mismo contrato que las ventanas de grupos, pero cada fila
// se ancla a una llave y a un numero de partido, para poder auditarla como el CSV
// del playoff (dos filas por participante).
const conferenceR16WindowSchema = z.object({
    kind: z.literal('r16-window'),
    edition: z.number().int().positive(),
    roundId: z.string(),
    windowStart: z.coerce.date(),
    windowEnd: z.coerce.date(),
    extendedWindowEnd: z.coerce.date(),
    note: z.string().optional(),
    matchSources: z.array(conferenceOfficialMatchSourceSchema.extend({
        tieId: z.string(),
        matchNumber: z.union([z.literal(1), z.literal(2)]),
    })),
});

const conferenceKnockoutSchema = z.object({
    kind: z.literal('knockout'),
    edition: z.number().int().positive(),
    status: z.enum(['planned', 'in-progress', 'completed']),
    formatNote: z.string().optional(),
    rounds: z.array(z.object({
        id: z.string(),
        name: z.string(),
        status: z.enum(['planned', 'in-progress', 'completed']),
        description: z.string().optional(),
        ties: z.array(z.object({
            id: z.string(),
            slotA: z.object({
                sourceType: z.enum(['group-winner', 'group-runner-up', 'sudamericana-eliminated', 'tie-winner']),
                sourceRef: z.string(),
                clubId: z.string().nullable(),
                label: z.string().optional(),
            }),
            slotB: z.object({
                sourceType: z.enum(['group-winner', 'group-runner-up', 'sudamericana-eliminated', 'tie-winner']),
                sourceRef: z.string(),
                clubId: z.string().nullable(),
                label: z.string().optional(),
            }),
            scoreA: z.number().optional(),
            scoreB: z.number().optional(),
            matchesPlayedA: z.number().int().min(0).max(2).optional(),
            matchesPlayedB: z.number().int().min(0).max(2).optional(),
            goalsForA: z.number().int().nonnegative().optional(),
            goalsForB: z.number().int().nonnegative().optional(),
            goalDifferenceA: z.number().int().optional(),
            goalDifferenceB: z.number().int().optional(),
            cleanSheetsA: z.number().int().min(0).max(2).optional(),
            cleanSheetsB: z.number().int().min(0).max(2).optional(),
            cardDeductionsA: z.number().nonnegative().optional(),
            cardDeductionsB: z.number().nonnegative().optional(),
            winnerClubId: z.string().nullable().optional(),
            winnerBasis: z.enum(['verified-total', 'reported-discipline-scenarios']).optional(),
            tiebreakReason: z.string().optional(),
        })),
    })),
});

// Las ventanas de cuartos, semifinal y final (qf/sf/f-window) codifican las políticas
// aprobadas para la edición 2026, por eso fijan edition=2026 y sus fechas. La 2027 usa
// otra regla de ventana (14 días o 2 partidos, con extensión de 7 días; ver
// docs/CONFERENCE_LEAGUE_SUDAMERICANA_2027.md) y tendrá sus propios documentos cuando
// se defina el formato de la fase principal.
// Played results require evidence; scheduled fixtures cannot carry scores or cards.
const conferenceQfWindowSchema = z.object({
    kind: z.literal('qf-window'),
    edition: z.literal(2026),
    roundId: z.literal('KO-QF'),
    status: z.enum(['planned', 'in-progress', 'completed']),
    windowStart: z.literal(QUARTERFINAL_WINDOW.start),
    windowEnd: z.literal(QUARTERFINAL_WINDOW.end),
    selectionPolicy: z.literal('first-two-official-local-dates'),
    verifiedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    note: z.string(),
    clubs: z.array(z.object({
        clubId: z.string(),
        tieId: z.string(),
        sourceRef: z.string(),
        qualification: z.enum(['confirmed', 'conditional']),
        selectionException: z.literal('last-two-completed-before-2026-10-09').optional(),
        scheduleSourceUrl: z.string().url(),
        note: z.string().optional(),
        fixtures: z.array(z.object({
            eventId: z.number().int().positive().optional(),
            sourceDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
            startTimestamp: z.number().int().positive().optional(),
            timeZone: z.string(),
            sourceCompetitionType: z.enum(['local-league', 'local-cup', 'conmebol']),
            sourceCompetition: z.string(),
            homeClub: z.string(),
            awayClub: z.string(),
            isHome: z.boolean(),
            status: z.enum(['scheduled', 'played']),
            goalsFor: z.number().int().nonnegative().nullable(),
            goalsAgainst: z.number().int().nonnegative().nullable(),
            yellowCards: z.number().int().nonnegative().nullable(),
            redCards: z.number().int().nonnegative().nullable(),
            sourceUrl: z.string().url(),
            verificationSources: z.array(z.string().url()).min(1).optional(),
            note: z.string().optional(),
            reusedR16SourceId: z.string().optional(),
            yellowCardReports: z.array(z.object({
                count: z.number().int().nonnegative(),
                sourceUrl: z.string().url(),
                kind: z.enum(['listed-events', 'reported-total']),
            }).strict()).min(2).refine(quarterfinalReportsHaveDistinctSources, 'Discipline reports require distinct sources without duplicates.').optional(),
        }).strict()).max(2),
    }).strict().superRefine((club, ctx) => {
        try {
            const selected = selectQuarterfinalFixtures(club.fixtures, new Set(), club).filter(Boolean);
            if (JSON.stringify(selected) !== JSON.stringify(club.fixtures) ||
                (club.selectionException && selected.length !== 2) ||
                club.fixtures.some((fixture) => fixture.sourceDate !== quarterfinalLocalDate(fixture))) {
                ctx.addIssue({ code: 'custom', message: 'Fixtures must match the local-date QF policy or the six specifically authorized historical games.' });
            }
        } catch {
            ctx.addIssue({ code: 'custom', message: 'Invalid fixture timestamp or venue time zone.' });
        }
        club.fixtures.forEach((fixture, index) => {
            const message = quarterfinalParticipantIssue(club.clubId, fixture);
            if (message) ctx.addIssue({ code: 'custom', path: ['fixtures', index], message });
        });
    })).refine((clubs) => new Set(clubs.map((club) => club.clubId)).size === clubs.length, 'Duplicate QF club plan.'),
}).strict();

// One finalist/semifinalist plan: its next two official fixtures from the window start (shared by SF and F).
const stagedClubSchema = (windowStart: string) => z.object({
        clubId: z.string(), tieId: z.string(), sourceRef: z.string(),
        scheduleSourceUrl: z.string().url(), note: z.string().min(1),
        pendingCompetition: z.object({
            sourceCompetition: z.string(), opponent: z.string(), isHome: z.boolean(),
            sourceUrl: z.string().url(), note: z.string().min(1),
        }).strict().optional(),
        fixtures: z.array(z.object({
            eventId: z.number().int().positive().optional(),
            sourceDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
            startTimestamp: z.number().int().positive().optional(), timeZone: z.string(),
            sourceCompetitionType: z.enum(['local-league', 'local-cup', 'conmebol']),
            sourceCompetition: z.string(), homeClub: z.string(), awayClub: z.string(), isHome: z.boolean(),
            status: z.enum(['scheduled', 'tbd', 'played']), selectionStatus: z.enum(['confirmed', 'provisional']),
            venue: z.string().optional(), sourceUrl: z.string().url(),
            verificationSources: z.array(z.string().url()).min(1), note: z.string().optional(),
            // Results exist only for played fixtures; null cards are unknown, never zero.
            goalsFor: z.number().int().nonnegative().nullable(), goalsAgainst: z.number().int().nonnegative().nullable(),
            yellowCards: z.number().int().nonnegative().nullable(), redCards: z.number().int().nonnegative().nullable(),
        }).strict()).length(2),
    }).strict().superRefine((club, ctx) => {
        semifinalPlanIssues(club, windowStart).forEach((message) => ctx.addIssue({ code: 'custom', message }));
    });

const conferenceSfWindowSchema = z.object({
    kind: z.literal('sf-window'),
    edition: z.literal(2026),
    roundId: z.literal('KO-SF'),
    status: z.enum(['planned', 'in-progress', 'completed']),
    windowStart: z.literal(SEMIFINAL_WINDOW_START),
    selectionPolicy: z.literal('next-two-official-local-dates'),
    verifiedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    note: z.string(),
    clubs: z.array(stagedClubSchema(SEMIFINAL_WINDOW_START)).length(4).refine((clubs) => new Set(clubs.map((club) => club.clubId)).size === 4, 'Four distinct semifinalists required.'),
}).strict();

const conferenceFWindowSchema = z.object({
    kind: z.literal('f-window'),
    edition: z.literal(2026),
    roundId: z.literal('KO-F'),
    status: z.enum(['planned', 'in-progress', 'completed']),
    windowStart: z.literal(FINAL_WINDOW_START),
    selectionPolicy: z.literal('next-two-official-local-dates'),
    verifiedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    note: z.string(),
    clubs: z.array(stagedClubSchema(FINAL_WINDOW_START)).length(2).refine((clubs) => new Set(clubs.map((club) => club.clubId)).size === 2, 'Two distinct finalists required.'),
}).strict();

const conferenceWindowCutSchema = z.object({
    kind: z.literal('window-cut'),
    edition: z.number().int().positive(),
    label: z.string(),
    windowStart: z.string(),
    windowEnd: z.string(),
    entries: z.array(z.object({
        clubId: z.string(),
        pot: z.enum(['Bombo 1', 'Bombo 2']),
        status: z.enum(['ok', 'no-match']),
        total: z.number(),
        gd: z.number().int().nullable().optional(),
        gf: z.number().int().nullable().optional(),
        sourceDate: z.string().nullable().optional(),
        competition: z.string().nullable().optional(),
        opponent: z.string().nullable().optional(),
        homeAway: z.enum(['home', 'away']).nullable().optional(),
        goalsFor: z.number().int().nullable().optional(),
        goalsAgainst: z.number().int().nullable().optional(),
        yellowCards: z.number().int().nonnegative().nullable().optional(),
        redCards: z.number().int().nonnegative().nullable().optional(),
        sourceUrl: z.string().url().nullable().optional(),
    })),
});

const conferenceQualificationStatus = z.enum(['confirmed', 'provisional']);

const conferenceQualificationSchema = z.object({
    kind: z.literal('qualification'),
    edition: z.number().int().positive(),
    cutoffDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    titleHolder: z.object({
        clubId: z.string(),
        name: z.string(),
        country: z.string().length(2),
        slotReleased: z.boolean(),
        note: z.string().optional(),
    }).optional(),
    rebotados: z.object({
        expected: z.number().int().nonnegative(),
        breakdown: z.array(z.object({ label: z.string(), count: z.number().int().nonnegative() })),
        note: z.string().optional(),
    }),
    countries: z.array(z.object({
        country: z.string().length(2),
        slots: z.number().int().positive(),
        status: conferenceQualificationStatus,
        note: z.string().optional(),
        clubs: z.array(z.object({
            clubId: z.string(),
            name: z.string(),
            leaguePosition: z.number().int().positive().optional(),
            points: z.number().optional(),
            status: conferenceQualificationStatus,
            route: z.enum(['league-table', 'second-division-champion']).default('league-table'),
            routeLabel: z.string().optional(),
        })),
        reserves: z.array(z.string()),
        sources: z.array(z.object({ label: z.string(), url: z.string().url() })),
    })),
});

const conferenceLeagueSudamericana = defineCollection({
    loader: glob({ base: './src/content/conference-league-sudamericana', pattern: '**/*.json' }),
    schema: z.discriminatedUnion('kind', [
        conferenceClubsSchema,
        conferenceStageSchema,
        conferenceGroupsSchema,
        conferenceKnockoutSchema,
        conferenceR16WindowSchema,
        conferenceQfWindowSchema,
        conferenceSfWindowSchema,
        conferenceFWindowSchema,
        conferenceWindowCutSchema,
        conferenceQualificationSchema,
    ]).superRefine((window, ctx) => {
        if (window.kind === 'qualification') {
            qualificationIssues(window).forEach((message) => ctx.addIssue({ code: 'custom', message }));
        }
        if (window.kind === 'sf-window' || window.kind === 'f-window') {
            window.clubs.forEach((club, clubIndex) => club.fixtures.forEach((fixture, fixtureIndex) =>
                semifinalResultIssues(fixture, window.verifiedAt).forEach((message) =>
                    ctx.addIssue({ code: 'custom', path: ['clubs', clubIndex, 'fixtures', fixtureIndex], message }))));
            return;
        }
        if (window.kind !== 'qf-window') return;
        window.clubs.forEach((club, clubIndex) => club.fixtures.forEach((fixture, fixtureIndex) => {
            try {
                quarterfinalFixtureIssues(fixture, window.verifiedAt, club).forEach((message) =>
                    ctx.addIssue({ code: 'custom', path: ['clubs', clubIndex, 'fixtures', fixtureIndex], message }));
            } catch {
                ctx.addIssue({ code: 'custom', message: 'Invalid QF source URL.' });
            }
        }));
    }),
});

export const collections = {
    'falopa-cup': falopaCup,
    'copa-pablo-milad': copaPabloMilad,
    clubs,
    'conference-league-sudamericana': conferenceLeagueSudamericana,
};
