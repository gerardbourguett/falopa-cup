# Falopa Cup

Sitio web para el seguimiento de campeonatos no oficiales del fútbol chileno: la **Falopa Cup**, la **Copa REDACTED** y la **Conference League Sudamericana**. Basado en el concepto del [Campeonato Mundial No Oficial (UFWC)](https://en.wikipedia.org/wiki/Unofficial_Football_World_Championships).

## Concepto

El título no se gana en un torneo — se toma en la cancha. El poseedor lo defiende en cada partido oficial, y si lo pierde (según las reglas de cada copa), el título pasa al rival.

- **Falopa Cup**: el título cambia si el defensor pierde. Los empates no transfieren.
- **Copa REDACTED**: el título solo cambia si el defensor **gana**. Si pierde o empata, sigue con él (es la copa del más malo).
- **Conference League Sudamericana**: torneo continental de fantasía que se juega con los resultados oficiales de los clubes clasificados. Reglas en `docs/CONFERENCE_LEAGUE_SUDAMERICANA_RULES.md`.

## Comandos

```sh
pnpm install      # Instala dependencias
pnpm dev          # Servidor local en localhost:4321
pnpm build        # Build de producción en ./dist/
pnpm preview      # Preview del build
pnpm test         # Validación de contenido + tests (Vitest)
pnpm check        # Tests + verificación de tipos (astro check)
```

## Agregar un partido

En lugar de editar JSON a mano, usa el CLI interactivo:

```sh
pnpm script:next
```

El CLI te guía paso a paso:

1. Selecciona el torneo (Falopa Cup o Copa REDACTED)
2. Ingresa el nombre de la competición (ej. `Liga de Primera · Fecha 12`)
3. Selecciona el equipo rival de la lista de clubes
4. Ingresa el marcador
5. Si es empate, puedes ingresar penales

El CLI calcula automáticamente `newHolderId` según las reglas de cada torneo e imprime el JSON listo para pegar en el archivo de la temporada.

```sh
# Con flag directo (sin prompt de torneo):
pnpm script:next -- --tournament falopa-cup
pnpm script:next -- -t copa-pablo-milad
```

El JSON se imprime en **stdout** — nunca escribe archivos automáticamente.

### ¿Dónde pego el JSON?

En el archivo JSON de la temporada correspondiente:

- `src/content/falopa-cup/YYYY.json`
- `src/content/copa-pablo-milad/YYYY.json`

Cada archivo tiene un array `matches` — agrega el objeto al final.

## Estructura del proyecto

```
src/
├── components/        # Componentes Astro y React
├── content/
│   ├── clubs/         # Info de cada club (id, nombre, logo)
│   ├── falopa-cup/    # Datos por temporada (JSON)
│   ├── copa-pablo-milad/
│   └── conference-league-sudamericana/  # Documentos por edición y fase
├── lib/
│   ├── tournament.ts  # Lógica compartida de las copas (getCurrentHolder, etc.)
│   ├── tournaments/conference-league-sudamericana/  # Lógica de la Conference
│   └── validation/    # Chequeos de integridad del contenido
├── pages/             # Rutas del sitio
└── styles/
    └── global.css     # Estilos globales (Tailwind v4 + tokens.css)
scripts/
├── next-match.ts      # CLI interactivo para ingresar partidos
└── validate-content.ts  # Validación de integridad (corre antes de los tests)
```

## Agregar un club nuevo

Crea un archivo JSON en `src/content/clubs/nombre-club.json`:

```json
{
  "id": "nombre-club",
  "name": "Nombre Completo del Club",
  "shortName": "Nombre Corto",
  "stadium": "Nombre del Estadio",
  "logo": "/logos/nombre-club.svg"
}
```

Y agrega el logo en `public/logos/` (el campo `logo` es opcional; si lo declaras, `pnpm test` verifica que el archivo exista).
