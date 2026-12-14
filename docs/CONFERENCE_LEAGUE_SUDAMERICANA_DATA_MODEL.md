# Data Model — Conference League Sudamericana

## 1. Objetivo

Este documento define el contrato de datos inicial para la **Conference League Sudamericana** dentro del repo `falopa-cup`.

La meta es que la implementación sea:

- aditiva
- serializable en JSON
- fácil de editar a mano
- fácil de consumir desde Astro/TypeScript
- fácil de evolucionar

Este modelo no reemplaza los JSON actuales de Falopa Cup o Copa Pablo Milad.

---

## 2. Carpeta recomendada

```text
src/content/conference-league-sudamericana/
```

Archivos sugeridos para la primera edición:

```text
src/content/conference-league-sudamericana/
├── 2026-clubs.json
├── 2026-stage.json
├── 2026-groups.json
└── 2026-knockout.json
```

### Convención por edición

- Cada archivo se llama `<edition>-<kind>.json` y hay **un solo** documento por edición y `kind`. `pnpm validate:content` rechaza nombres que no calcen y documentos duplicados.
- Las páginas buscan documentos con `getConferenceDoc(entries, kind, edition)` (`src/lib/tournaments/conference-league-sudamericana/content.ts`), nunca solo por `kind`.
- `validate:content` valida cada edición por separado. Una edición que solo tiene `qualification` todavía no empezó y no exige `clubs`/`stage`/`groups`; apenas aparece cualquier otro documento, exige los tres.
- El `status` de `knockout` debe calzar con sus rondas: `completed` si todas lo están, `planned` si ninguna empezó, `in-progress` en otro caso.
- Las ventanas `qf-window`, `sf-window` y `f-window` codifican las políticas aprobadas para 2026 y solo aceptan esa edición.

---

## 3. Archivo `2026-clubs.json`

Contiene la nómina oficial de participantes, su vía de entrada y sus datos de siembra.

### Estructura propuesta

```json
{
  "year": 2026,
  "tournament": "conference-league-sudamericana",
  "clubs": [
    {
      "clubId": "independiente",
      "country": "Argentina",
      "entryType": "base",
      "entryLabel": "Cupo base",
      "conmebolRank": 3,
      "conmebolPoints": 3404.4,
      "directToMainStage": true,
      "pot": 1
    }
  ]
}
```

### Campos

- `year`: año de la edición
- `tournament`: id del torneo
- `clubs`: listado de participantes

### Campos por club

- `clubId`: debe apuntar a un club existente en `src/content/clubs/`
- `country`: país del club
- `entryType`: una de:
  - `base`
  - `libertadores-f1`
  - `libertadores-f2`
  - `sudamericana-f1`
- `entryLabel`: texto visible
- `conmebolRank`: posición en ranking CONMEBOL
- `conmebolPoints`: puntaje CONMEBOL
- `directToMainStage`: si entra directo a 32
- `pot`: bombo inicial, si aplica

---

## 4. Archivo `2026-stage.json`

Describe la fase previa y el estado general del torneo.

### Estructura propuesta

```json
{
  "year": 2026,
  "tournament": "conference-league-sudamericana",
  "format": {
    "initialClubCount": 53,
    "directToMainStage": 11,
    "preliminaryTieCount": 21,
    "mainStageClubCount": 32,
    "groupCount": 8,
    "clubsPerGroup": 4,
    "knockoutStartsAt": "round-of-16"
  },
  "windows": [
    {
      "roundId": "preliminary",
      "label": "Fase Previa",
      "windowStart": "2026-04-01",
      "windowEnd": "2026-04-14",
      "countedMatchesPerClub": 1
    }
  ],
  "preliminaryTies": [
    {
      "id": "pre-01",
      "clubA": "bahia",
      "clubB": "deportes-limache",
      "winnerClubId": null,
      "status": "pending"
    }
  ]
}
```

### Campos de `format`

- `initialClubCount`
- `directToMainStage`
- `preliminaryTieCount`
- `mainStageClubCount`
- `groupCount`
- `clubsPerGroup`
- `knockoutStartsAt`

### Campos de `windows`

Cada ventana define una ronda de evaluación real.

- `roundId`
- `label`
- `windowStart`
- `windowEnd`
- `countedMatchesPerClub`

### Campos de `preliminaryTies`

- `id`
- `clubA`
- `clubB`
- `winnerClubId`
- `status`: `pending` | `played`

---

## 5. Archivo `2026-groups.json`

Define composición de grupos, cruces ficticios y tabla.

### Estructura propuesta

```json
{
  "year": 2026,
  "tournament": "conference-league-sudamericana",
  "groups": [
    {
      "id": "A",
      "clubs": [
        "independiente",
        "melgar",
        "danubio",
        "real-tomayapo"
      ],
      "fixtures": [
        {
          "roundId": "group-matchday-1",
          "pairings": [
            { "clubA": "independiente", "clubB": "real-tomayapo" },
            { "clubA": "melgar", "clubB": "danubio" }
          ]
        }
      ],
      "table": [
        {
          "clubId": "independiente",
          "played": 0,
          "wins": 0,
          "draws": 0,
          "losses": 0,
          "points": 0,
          "fantasyFor": 0,
          "fantasyAgainst": 0,
          "fantasyDiff": 0
        }
      ]
    }
  ]
}
```

### Campos por grupo

- `id`
- `clubs`
- `fixtures`
- `table`

### Campos por fixture grupal

- `roundId`
- `pairings`

### Campos por pairing

- `clubA`
- `clubB`

### Campos por fila de tabla

- `clubId`
- `played`
- `wins`
- `draws`
- `losses`
- `points`
- `fantasyFor`
- `fantasyAgainst`
- `fantasyDiff`

---

## 6. Archivo `2026-knockout.json`

Modela la fase eliminatoria.

### Estructura propuesta

```json
{
  "year": 2026,
  "tournament": "conference-league-sudamericana",
  "rounds": [
    {
      "id": "round-of-16",
      "label": "Octavos de final",
      "ties": [
        {
          "id": "r16-01",
          "clubA": "independiente",
          "clubB": "melgar",
          "winnerClubId": null,
          "scoreA": null,
          "scoreB": null,
          "tiebreakReason": null,
          "status": "pending"
        }
      ]
    }
  ]
}
```

### Campos por ronda

- `id`
- `label`
- `ties`

### Campos por llave

- `id`
- `clubA`
- `clubB`
- `winnerClubId`
- `scoreA`
- `scoreB`
- `tiebreakReason`
- `status`

---

## 7. Fuente de partido real por ronda

Para calcular resultados, conviene tener una estructura serializable intermedia.

### Estructura sugerida

```json
{
  "roundId": "preliminary",
  "clubSources": [
    {
      "clubId": "bahia",
      "sourceCompetition": "Serie A",
      "sourceDate": "2026-04-05",
      "homeClub": "Bahia",
      "awayClub": "Vitória",
      "goalsFor": 2,
      "goalsAgainst": 0,
      "isHome": true,
      "counted": true
    }
  ]
}
```

### Campos

- `roundId`
- `clubSources`

### Campos por source

- `clubId`
- `sourceCompetition`
- `sourceDate`
- `homeClub`
- `awayClub`
- `goalsFor`
- `goalsAgainst`
- `isHome`
- `counted`

---

## 8. Resultado fantasy por ronda

El cálculo ideal debería persistirse o reconstruirse fácil.

### Estructura sugerida

```json
{
  "roundId": "preliminary",
  "scores": [
    {
      "clubId": "bahia",
      "basePoints": 3,
      "bonusPoints": 0,
      "penaltyPoints": 0,
      "total": 3,
      "explanation": [
        "Victoria = 3"
      ]
    }
  ]
}
```

### Campos

- `roundId`
- `scores`

### Campos por score

- `clubId`
- `basePoints`
- `bonusPoints`
- `penaltyPoints`
- `total`
- `explanation`

---

## 9. Reglas de puntaje iniciales

Regla sugerida para primera implementación:

- victoria = 3
- empate = 1
- derrota = 0
- +1 por ganar por 2 o más goles
- -1 por perder de local

Esto debe implementarse como lógica, no hardcodearse en los JSON.

Los JSON solo deberían almacenar:
- partido fuente
- resultado calculado
- explicación opcional

---

## 10. Tipos TypeScript sugeridos

```ts
export type ConferenceEntryType =
  | 'base'
  | 'libertadores-f1'
  | 'libertadores-f2'
  | 'sudamericana-f1';

export interface ConferenceClubEntry {
  clubId: string;
  country: string;
  entryType: ConferenceEntryType;
  entryLabel: string;
  conmebolRank: number | null;
  conmebolPoints: number | null;
  directToMainStage: boolean;
  pot: number | null;
}

export interface ConferenceClubsFile {
  year: number;
  tournament: 'conference-league-sudamericana';
  clubs: ConferenceClubEntry[];
}

export interface ConferenceWindow {
  roundId: string;
  label: string;
  windowStart: string;
  windowEnd: string;
  countedMatchesPerClub: number;
}

export interface ConferenceTie {
  id: string;
  clubA: string;
  clubB: string;
  winnerClubId: string | null;
  scoreA: number | null;
  scoreB: number | null;
  tiebreakReason?: string | null;
  status: 'pending' | 'played';
}

export interface ConferenceStageFile {
  year: number;
  tournament: 'conference-league-sudamericana';
  format: {
    initialClubCount: number;
    directToMainStage: number;
    preliminaryTieCount: number;
    mainStageClubCount: number;
    groupCount: number;
    clubsPerGroup: number;
    knockoutStartsAt: string;
  };
  windows: ConferenceWindow[];
  preliminaryTies: Omit<ConferenceTie, 'scoreA' | 'scoreB' | 'tiebreakReason'>[];
}

export interface ConferenceGroupPairing {
  clubA: string;
  clubB: string;
}

export interface ConferenceGroupFixture {
  roundId: string;
  pairings: ConferenceGroupPairing[];
}

export interface ConferenceGroupTableRow {
  clubId: string;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  points: number;
  fantasyFor: number;
  fantasyAgainst: number;
  fantasyDiff: number;
}

export interface ConferenceGroup {
  id: string;
  clubs: string[];
  fixtures: ConferenceGroupFixture[];
  table: ConferenceGroupTableRow[];
}

export interface ConferenceGroupsFile {
  year: number;
  tournament: 'conference-league-sudamericana';
  groups: ConferenceGroup[];
}

export interface ConferenceKnockoutRound {
  id: string;
  label: string;
  ties: ConferenceTie[];
}

export interface ConferenceKnockoutFile {
  year: number;
  tournament: 'conference-league-sudamericana';
  rounds: ConferenceKnockoutRound[];
}

export interface ConferenceClubSourceMatch {
  clubId: string;
  sourceCompetition: string;
  sourceDate: string;
  homeClub: string;
  awayClub: string;
  goalsFor: number;
  goalsAgainst: number;
  isHome: boolean;
  counted: boolean;
}

export interface ConferenceRoundSourceFile {
  roundId: string;
  clubSources: ConferenceClubSourceMatch[];
}

export interface ConferenceFantasyScore {
  clubId: string;
  basePoints: number;
  bonusPoints: number;
  penaltyPoints: number;
  total: number;
  explanation: string[];
}

export interface ConferenceRoundScoresFile {
  roundId: string;
  scores: ConferenceFantasyScore[];
}
```

---

## 11. Reglas de compatibilidad con el repo actual

Este modelo debe respetar estas restricciones:

- no modificar `src/content/falopa-cup/`
- no modificar `src/content/copa-pablo-milad/`
- no asumir que `MatchEntry` sirve para este torneo
- no mezclar lógica del nuevo torneo con la UI
- no cambiar IDs de clubes existentes

---

## 12. Implementación mínima viable

La MVP del torneo debería permitir:

1. cargar participantes
2. cargar ranking/coeficiente
3. definir 21 llaves de fase previa
4. asociar 1 partido real por club en una ventana
5. calcular puntajes
6. resolver ganadores
7. poblar 32 clasificados
8. renderizar grupos o siguiente etapa

---

## 13. Decisión recomendada para Codex

Codex debería implementar primero:

- tipos
- lector de JSON
- motor de puntaje por ventana
- motor de resolución de llaves
- contenido 2026 de ejemplo
- páginas de lectura simple

Y recién después:

- grupos completos
- tablas derivadas
- CLI editorial específico

## 14. Resultados de cuartos 2026

Actualización del 9 de octubre: `selectionException: last-two-completed-before-2026-10-09` solo admite seis encuentros identificados para Alianza Lima, Orense y Metropolitanos. Los cinco reutilizados llevan `reusedR16SourceId`, validado contra fecha, URL, marcador, disciplina, condición y rival originales de octavos. `startTimestamp` puede faltar únicamente en estos partidos históricos autorizados: se preserva la fecha local sin inventar una hora. Los encuentros ordinarios siguen requiriendo timestamp y ventana 24 de septiembre–15 de octubre.

El soporte opcional `yellowCardReports` conserva conteos y fuentes cuando las amarillas son desconocidas y las rojas conocidas. `reportedTotals` enumera combinaciones informadas; `winnerBasis` distingue `verified-total` de `reported-discipline-scenarios`. Los escenarios no son límites universales para futuras actas. Las amarillas de Caballero ahora son 3/2 por corrección del usuario: sus registros no usan informes provisionales para resolver la llave y su total es 3,75.

Semifinales mantiene cruces fijos SF-1 = QF-1/QF-2 y SF-2 = QF-3/QF-4. Poblar los participantes no crea resultados: la ronda `KO-SF` es `planned` mientras no haya partidos jugados y `in-progress` cuando los hay (nunca `completed` sin un ganador verificado), sin ganadores ni puntajes almacenados en las llaves.

La programación posterior usa `2026-sf-window.json`, `kind: sf-window`, inicio inclusivo `2026-10-09` y política `next-two-official-local-dates`, sin campo de fecha final. Los ocho cupos pueden ser `scheduled` con fecha, `tbd` con `sourceDate: null` o `played`; solo las horas confirmadas tienen `startTimestamp`. El `status` del documento es `planned` sin partidos jugados e `in-progress` con ellos, y debe coincidir con el de la ronda `KO-SF`. `selectionStatus: provisional` y `pendingCompetition` preservan la incertidumbre cuando otra competición sin fecha puede intercalarse. El esquema y la integridad exigen que una copa pendiente conserve el aviso y el segundo cupo provisional. Un cupo `scheduled` o `tbd` conserva goles y tarjetas `null`; el frontend no calcula ni muestra ceros como puntajes de partidos programados. Un cupo `played` exige goles enteros, fecha no posterior a `verifiedAt` y `verificationSources`; las tarjetas desconocidas permanecen `null`. `buildSemifinalClubTotal` y `semifinalFantasyScore` (en `semifinals.ts`) usan la misma función de puntaje que cuartos y distinguen `pending`, `partial`, `upper-bound` y `verified`. `resolveSemifinalResult` decide una llave solo si ambos clubes jugaron sus dos cupos y un total `verified` supera el total o la cota del rival; igualdad o tarjetas desconocidas que puedan cambiar el orden la dejan sin resolver (los desempates de semifinales no están modelados). El ganador se guarda en la llave `KO-SF` (`winnerClubId`, `winnerBasis: verified-total`), `validateSemifinalIntegrity` lo compara con la resolución, y la final `KO-F` solo contiene a los ganadores. La ronda y la ventana pasan a `completed` cuando ambas llaves están resueltas.

La integridad de cuartos exige exactamente una ronda `KO-SF`. Para escenarios disciplinarios, `quarterfinalReportsHaveDistinctSources` rechaza duplicados de URL normalizada; la misma regla se aplica al esquema y a la validación de fixtures que alimenta los totales y el resolver. Dos copias de una fuente no constituyen corroboración independiente.

`2026-qf-window.json` identifica la ventana local autorizada, `verifiedAt` y estado `planned`, `in-progress` o `completed`. Cada club conserva dos espacios seleccionados con `selectQuarterfinalFixtures`; la ausencia de un encuentro es `null`, sin partido sintético ni puntos.

Un fixture `scheduled` conserva goles y tarjetas `null`. Un fixture `played` exige goles enteros, fecha no posterior al corte de verificación y `verificationSources`; tarjetas desconocidas pueden permanecer `null`. `note` documenta reprogramaciones, discrepancias y límites de las fuentes. El `eventId` es opcional para fuentes externas que no publican un ID de Sofascore. Si la fuente es Sofascore, exige el ID exacto y su fragmento; nunca se reusa un ID de otra fecha/ida/vuelta.

`quarterfinalFantasyScore` calcula solo partidos jugados. `buildQuarterfinalClubTotal` distingue `pending` (sin jugados), `partial` (un jugado), `upper-bound` (dos jugados con disciplina desconocida) y `verified` (dos completos). `resolveQuarterfinalWinner` no resuelve encuentros faltantes, igualdad o cotas superpuestas. La validación compara el ganador almacenado con esa resolución y conserva la relación fija con el slot de semifinales. El frontend deriva los puntajes de las mismas funciones, muestra `?` para tarjetas desconocidas y `≤`/asterisco para cotas.

## Final (`2026-f-window.json`)

`kind: f-window`, `roundId: KO-F`, ventana desde `2026-10-20` inclusive y política `next-two-official-local-dates`, sin fecha final. Reutiliza el esquema de cupos de semifinales (`stagedClubSchema`) con dos clubes (`tieId: F-1`, `sourceRef: SF-1`/`SF-2`) y la lógica de `semifinals.ts` parametrizada por fecha de inicio. `finals.ts` expone `FINAL_WINDOW_START`, `buildFinalClubTotal`, `resolveFinalResult` y `validateFinalIntegrity`. La validación exige que ambas semifinales estén decididas y que los dos clubes sean exactamente los de los cupos de `F-1`, que ningún evento de fases anteriores se reutilice, que el estado de la ventana y de la ronda `KO-F` siga la evidencia (`planned`, `in-progress`, `completed` con campeón) y que `winnerClubId`/`winnerBasis` coincidan con la resolución. `scripts/validate-content.ts` exige la ventana para aceptar una final iniciada o un campeón.
