# Conference League Sudamericana 2027

Estado: **definición de clasificados**. El formato de competencia (previa, grupos y eliminación directa) se cierra cuando la nómina esté completa.

## 1. Cupos

### 1.1. Cupos base por país

Se otorgan a los clubes mejor ubicados en la **tabla anual o acumulada 2026** de la primera división de cada país que **no** clasificaron a la Copa Libertadores 2027 ni a la Copa Sudamericana 2027.

| País | Cupos |
|------|-------|
| Bolivia | 3 |
| Chile | 3 |
| Colombia | 3 |
| Ecuador | 3 |
| Paraguay | 3 |
| Perú | 4 |
| Uruguay | 3 |
| Venezuela | 3 |
| Argentina | 1 |
| Brasil | 1 |
| **Total** | **27** |

### 1.2. Cupo del campeón vigente

El campeón de la edición anterior (Alianza Lima, campeón 2026) tiene cupo para defender el título. Si clasifica a la Copa Libertadores 2027, el cupo queda libre y pasa a su país: por eso **Perú tiene 4 cupos base**.

### 1.3. Rebotados continentales

Se suman los clubes **eliminados en las fases previas** de las copas 2027:

- eliminados de la Fase 1 de la Copa Libertadores,
- eliminados de la Fase 2 de la Copa Libertadores,
- eliminados de la Fase 1 de la Copa Sudamericana.

Los eliminados de la Fase 3 de la Libertadores no cuentan, porque pasan a la fase de grupos de la Sudamericana.

Estos cupos se completan cuando terminen esas fases (febrero–marzo de 2027). Hasta entonces quedan pendientes.

### 1.4. Liga con menos clubes que cupos

Si un país no tiene suficientes clubes de primera división fuera de las copas, el cupo que falta va al campeón de la segunda división (el ascendido en primer lugar).

### 1.5. Cabezas de serie

El cabeza de serie de cada país es su club **mejor ubicado en la tabla de liga** entre los clasificados a esta copa, rebotados incluidos. Un club que llega desde la segunda división queda detrás de todos los de primera. Hasta que se conozcan los rebotados, el cabeza de serie sale de los cupos base.

### 1.6. Total

27 cupos base + 27 rebotados (3 de la Fase 1 y 8 de la Fase 2 de la Libertadores, 16 de la Fase 1 de la Sudamericana) = **54 clubes**. El paso de 54 a la fase de grupos se define junto con el formato.

## 2. Regla por ventana

- Ventana base: **14 días** desde el inicio de la ronda.
- Cada club cuenta **hasta 2 partidos oficiales** dentro de la ventana, en orden cronológico.
- La ventana de un club se cierra con **lo que ocurra primero**: jugar sus 2 partidos o cumplirse los 14 días.
- Si al cumplirse los 14 días un club no completó sus 2 partidos, su ventana se **extiende hasta 7 días más** (21 en total), solo hasta completar los 2 partidos.
- Si al terminar la extensión todavía le falta un partido, ese partido cuenta **0** (política `no-match`).
- Oficiales válidos: liga local, copa nacional y CONMEBOL. Sin amistosos.
- Puntaje fantasy y desempates: los mismos de 2026 ([reglas](CONFERENCE_LEAGUE_SUDAMERICANA_RULES.md)).

## 3. Nómina de cupos base (corte inicial: 6 de diciembre de 2026)

Chile y Argentina actualizados al 11 de diciembre de 2026; Ecuador, Bolivia y Colombia, al 14 de diciembre. **Los 27 cupos base están confirmados.**

Alianza Lima, campeón 2026, clasificó a la fase de grupos de la Copa Libertadores 2027: su cupo pasa a Perú (sección 1.2).

Página: `/conference-league-sudamericana/2027`. Datos: `src/content/conference-league-sudamericana/2027-qualification.json`.

Estado: **Confirmado** = ningún resultado pendiente puede cambiarlo. **Provisorio** = depende de partidos que se juegan después del corte.

| País | Clasificados | Reservas | Estado |
|------|--------------|----------|--------|
| Perú (4) | Alianza Atlético (9º, 50), Los Chankas (10º, 48), Sport Boys (11º, 43), Juan Pablo II College (12º, 42) | Comerciantes Unidos, Atlético Grau | Confirmado |
| Uruguay (3) | Central Español (9º, 44), Defensor Sporting (10º, 43), Cerro (11º, 42) | Juventud, Boston River | Confirmado |
| Venezuela (3) | Caracas (9º, 32), Monagas (10º, 29), Zamora (11º, 25) | Rayo Zuliano, Trujillanos | Confirmado |
| Brasil (1) | Vitória (14º, 44) | Mirassol | Confirmado |
| Paraguay (3) | 2 de Mayo (8º, 53), Sportivo Luqueño (10º, 45), Deportivo Santaní (campeón de la Intermedia) | — | Confirmado |
| Chile (3) | Deportes Concepción (9º, 39), Palestino (10º, 38), Huachipato (11º, 38) | Audax Italiano, O'Higgins | Confirmado |
| Ecuador (3) | Deportivo Cuenca (7º, 54), Mushuc Runa (9º, 50), Leones FC (11º, 47) | Técnico Universitario, Orense | Confirmado |
| Bolivia (3) | Independiente Petrolero (9º, 38), Blooming (10º, 34), Universitario de Vinto (11º, 32) | Real Oruro, San Antonio Bulo Bulo | Confirmado |
| Colombia (3) | Millonarios (9º, 65), Deportes Tolima (10º, 64), Águilas Doradas (11º, 51) | Internacional de Bogotá, Deportivo Pasto | Confirmado |
| Argentina (1) | Independiente (13º, 47) | Defensa y Justicia | Confirmado |

### Notas por país

- **Paraguay:** la liga tiene 12 clubes y 8 juegan copas 2027. El tercer cupo va al campeón de la División Intermedia 2026, Deportivo Santaní ([ABC Color](https://www.abc.com.py/deportes/futbol/ascenso/2026/10/25/deportivo-santani-campeon-de-la-division-intermedia/)).
- **Chile:** Colo-Colo eliminó a O'Higgins en Copa Chile (3-0 en la vuelta, 8-2 global). Ñublense pasó a la Sudamericana y Huachipato conservó su cupo en la Conference.
- **Ecuador:** la LigaPro terminó el 12 de diciembre. IDV ganó la Copa Ecuador (1-1, 4-3 en penales ante Universidad Católica) y, como ya estaba clasificado, el cupo pasó a la Católica. Las posiciones están ordenadas por puntos en la tabla de las tres fases; LigaPro numera la tabla por grupo de fase (hexagonal, cuadrangular, descenso), con ese orden los tres serían Leones, Emelec y Cuenca.
- **Bolivia:** la temporada terminó el 13 de diciembre. Van a copas los 8 primeros: Always Ready y Real Potosí, finalistas de la Copa Bolivia, ya estaban clasificados por liga. No hay comunicado oficial de la FBF sobre la reasignación de ese cupo.
- **Colombia:** van a copas Junior, Nacional, Santa Fe, América, Bucaramanga, Once Caldas, Medellín y Deportivo Cali. Las finales de la Liga BetPlay 2026-II (vuelta el 16 de diciembre) y de la Copa BetPlay (15 y 19 de diciembre) solo cambian a qué copa va cada uno. Águilas Doradas supera a Internacional de Bogotá por diferencia de gol.
- **Argentina:** Barracas Central clasificó a la Sudamericana tras la eliminación de Independiente en el Clausura. El cupo de la Conference pasa a Independiente, 13.º con 47 puntos y por delante de Defensa y Justicia por fair play.

### Fuentes principales

- Perú: [Infobae](https://www.infobae.com/peru/deportes/2026/11/22/equipos-clasificados-a-la-copa-libertadores-y-sudamericana-2027-asi-quedaron-distribuidos-los-cupos-de-la-liga-1/), [Andina](https://andina.pe/agencia/noticia-liga-1-2026-equipos-clasificaron-a-copa-libertadores-y-copa-sudamericana-1100320.aspx), [Wikipedia](https://es.wikipedia.org/wiki/Liga1_2026_(Per%C3%BA))
- Uruguay: [RSSSF](https://rsssf.org/tablesu/uru2026.html), [El Observador](https://www.elobservador.com.uy/futbol/asi-quedaron-las-tablas-posiciones-del-clausura-y-la-anual-la-victoria-penarol-el-triunfo-que-le-valio-us-3000000-y-abrio-una-puerta-nacional-n6064508)
- Venezuela: [Liga FUTVE, tabla acumulada](https://ligafutve.org/table/tabla-acumulada-liga-futve-temporada-2026/)
- Brasil: [Wikipedia](https://en.wikipedia.org/wiki/2026_Campeonato_Brasileiro_S%C3%A9rie_A), [Diário do Pará](https://diariodopara.com.br/bola/brasileirao-2026-termina-veja-quem-vai-a-libertadores-a-sul-americana-e-quem-caiu/)
- Paraguay: [Wikipedia](https://en.wikipedia.org/wiki/2026_Copa_de_Primera), [Infobae](https://www.infobae.com/espana/agencias/2026/12/06/paraguay-cierra-el-torneo-clausura-con-olimpia-en-la-cima-y-cerro-porteno-sumido-en-crisis/)
- Chile: [Emol, tabla](https://www.emol.com/especiales/2026/deportes/liga-de-primera/tabla-posiciones.asp), [BioBioChile](https://www.biobiochile.cl/noticias/deportes/futbol/futbol-nacional/2026/12/05/everton-la-serena-y-limache-hacen-historia-y-aseguran-su-presencia-en-la-copa-sudamericana-2027.shtml), [La Tercera, semifinal y cupo de Ñublense](https://www.latercera.com/el-deportivo/noticia/por-el-doblete-colo-colo-supera-de-principio-a-fin-a-ohiggins-y-se-encontrara-con-la-u-en-la-final-de-la-copa-chile/)
- Ecuador: [Wikipedia](https://en.wikipedia.org/wiki/2026_LigaPro_Serie_A), [Extra, tabla final](https://www.extra.ec/noticia/deportes/ligapro-2026-asi-quedo-tabla-final-hexagonal-descenso-170663.html), [Primicias, cupos 2027](https://www.primicias.ec/deportes/ligapro/cupos-equipos-ecuatorianos-torneos-internacionales-copa-libertadores-copa-sudamericana-conmebol-139332/)
- Bolivia: [Wikipedia](https://es.wikipedia.org/wiki/Primera_Divisi%C3%B3n_de_Bolivia_2026), [Wikipedia (inglés)](https://en.wikipedia.org/wiki/2026_FBF_Divisi%C3%B3n_Profesional), [Correo del Sur, Copa Bolivia](https://correodelsur.com/deporte/20261126/always-ready-empato-con-real-y-es-el-nuevo-monarca-de-la-copa-bolivia.html)
- Colombia: [Wikipedia](https://en.wikipedia.org/wiki/2026_Categor%C3%ADa_Primera_A_season), [Publimetro, cupos 2027](https://www.publimetro.co/deportes/2026/12/09/definidos-los-cupos-a-copas-internacionales-del-fpc-para-2027-millonarios-se-quedo-sin-nada/), [Noticias RCN, reclasificación](https://www.noticiasrcn.com/deportes/reclasificacion-liga-betplay-2026-1082329)
- Argentina: [Wikipedia](https://en.wikipedia.org/wiki/2026_AFA_Liga_Profesional_de_F%C3%BAtbol), [Libertadores 2027, participantes](https://es.wikipedia.org/wiki/Anexo:Equipos_participantes_en_la_Copa_Libertadores_2027), [TyC Sports, cupo de Barracas](https://www.tycsports.com/liga-profesional-de-futbol/por-que-barracas-central-se-clasifico-a-la-copa-sudamericana-id774367.html), [El Gráfico, desempate](https://www.elgrafico.com.ar/articulo/primera-division/103888/exclusivo-asi-es-el-insolito-desempate-que-favorecio-a-independiente-y-dejo-a-defensa-sin-la-sudamericana)

## 4. Pendientes

| Fecha | Qué se define |
|-------|---------------|
| Feb–mar 2027 | Fases previas de Libertadores y Sudamericana: 27 rebotados |
