# Changelog

## 2026-12-14 · Nómina Conference 2027 completa

### Changed
- Ecuador, Bolivia y Colombia confirmados: los 27 cupos base de la Conference 2027 quedan definidos.
- Colombia: entran Millonarios y Deportes Tolima con Águilas Doradas; Medellín y Deportivo Cali van a copas CONMEBOL.

## 2026-12-11 · Conference por edición

### Added
- Helper `getConferenceDoc(entries, kind, edition)` para leer documentos de la Conference por tipo y edición.
- `validate:content` valida cada edición de la Conference por separado, exige `<edition>-<kind>.json` sin duplicados y valida la nómina de clasificados (también en el esquema de Astro).
- Chequeo de que el `status` del cuadro calce con el de sus rondas.

### Changed
- Las páginas de la Conference 2026 (portada del torneo, wiki, final) y la de 2027 leen sus documentos por edición.
- La portada muestra la edición más reciente de la Conference y toma el escudo del campeón desde los datos.
- `2026-knockout.json` pasa a `status: completed` (todas sus rondas ya lo estaban).

## 2026-12-11

### Removed
- Blog de la plantilla de Astro (posts de ejemplo, RSS, layout `BlogPost`, imágenes placeholder) y su enlace en la navegación.
- Componentes sin uso: `Header.astro`, `HeaderLink.astro`, `FormattedDate.astro` y `src/lib/utils.ts`.
- Dependencias sin uso: `@astrojs/mdx`, `@astrojs/rss` y `tailwind-merge`.
- 31 logos SVG que ningún club referenciaba (se usan las versiones PNG).
- `.claude/settings.local.json` del repositorio (ahora en `.gitignore`).

### Changed
- La página «Acerca» usa el layout del sitio y menciona la Conference League Sudamericana.
- La imagen para compartir por defecto es `/og/home.svg` y el favicon apunta a `favicon.svg`.
- `validate:content` verifica que cada logo declarado exista en `public/`.
- Santiago Morning queda sin logo hasta tener su escudo (antes apuntaba a un archivo inexistente).
- `script:next` muestra la fecha del reinado en UTC (antes podía mostrar el día anterior).
- README, CLAUDE.md, AGENTS.md y PROTOCOL.md actualizados.

## 2026-05-24

### Changed
- Se eliminó la cinta visual `TITULO EN JUEGO` de las tarjetas de partido porque en Falopa Cup y Copa Pablo Milad todas las tarjetas ya representan defensas del título.
- Se eliminó también la chapa visual `DEFIENDE` para simplificar el encabezado del marcador.
- Se actualizaron resultados, tarjetas y puntajes fantasy pendientes de `Conference League Sudamericana` para la Fecha 1 de grupos.
- Se cargaron nuevos resultados de `Falopa Cup` y `Copa Pablo Milad` 2026, dejando sus próximas defensas en estado pendiente.

### Verified
- `pnpm test`

## 2026-04-01

### Added
- Design tokens base para spacing, bordes, sombras y focus states.
- Wrapper `ButtonLink` sobre Ark UI como primitive inicial para CTAs.
- CSS Modules para home, navegación, footer, Hero, ChampionCard, MatchCard y Palmares.
- Lógica `getCurrentReign()` para obtener la fecha exacta de inicio del reinado vigente.

### Changed
- Se migró la capa visual principal desde estilos inline / bloques `<style>` embebidos hacia CSS Modules.
- La home ahora muestra correctamente la fecha de inicio del reinado actual, en vez de la fecha del último partido del campeón vigente.
- `pnpm check` quedó limpio tras sacar los falsos positivos históricos de `MatchCard.astro` y `Palmares.astro`.

### Verified
- `pnpm test`
- `pnpm check`
