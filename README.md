# Nossa História de Amor

Jogo beat 'em up em HTML5 canvas sobre a história da família (2011 → 2026).
1 ou 2 jogadores (mesmo teclado ou controles), 5 fases, ranking salvo no navegador.
Site estático: não precisa de build. Abra `index.html` ou publique a pasta (GitHub → Vercel).

## Controles
- **J1:** WASD mover · J golpe · K pulo · L amor (especial) · Q trocar personagem
- **J2:** setas mover · `,` golpe · `.` pulo · `/` amor · Shift direito trocar
- Celular: botões de toque (controlam o J1). Gamepads também funcionam.

## Estrutura
```
index.html                 página do jogo
css/style.css              estilos (botões de toque, caixa de nome do ranking)
js/
  00-atlas.js              sprites dos personagens (imagem embutida + posições)
  01-config-utils-audio.js CONFIG (textos, fases, ondas, inimigos), utilidades, som e música
  02-input-cenarios.js     teclado, toque, controles e cenários desenhados
  03-entidades-combate.js  personagens, golpes, inimigos, chefes, itens
  04-desenho-hud.js        desenho de inimigos/personagens e HUD
  05-fases-menus-loop.js   fases, cutscenes, menu, seleção, ranking e laço principal
assets/
  fotos/                   fotos das fases (outdoor e polaroid), nomeadas por ano
  cenario/                 barraca de batata, mesas e arco do casamento
  veiculos/                carro (cpark, cf0-cf4) e avião (pl0-pl4)
  hospital/                fachada, ambulância e objetos do hospital
  cenarios/                (opcional) cenario1.jpg … cenario5.jpg: fundos de foto por fase
```
Para trocar uma foto, substitua o arquivo em `assets/fotos/` mantendo o nome.
