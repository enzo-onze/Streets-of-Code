// ============================================================================
// PLANO DE FUNDO COM ROLAGEM HORIZONTAL CONTÍNUA (Aula 8 - fundo.js)
// ============================================================================

function Fundo(context) {
  this.context = context;
  this.posicaoEmenda = 0;
  this.larguraSegmento = 800;
}

Fundo.prototype.avancar = function (deslocamentoX) {
  this.posicaoEmenda += deslocamentoX;
  if (this.posicaoEmenda >= this.larguraSegmento) {
    this.posicaoEmenda -= this.larguraSegmento;
  }
};

Fundo.prototype.desenharSegmento = function (offsetX, indiceBloco) {
  var ctx = this.context;

  // 1. Céu noturno urbano
  var gradCeu = ctx.createLinearGradient(0, 0, 0, 250);
  gradCeu.addColorStop(0, '#090d1a');
  gradCeu.addColorStop(1, '#18233c');
  ctx.fillStyle = gradCeu;
  ctx.fillRect(offsetX, 0, 800, 250);

  // 2. Silhueta de prédios ao fundo
  var predios = [
    { x: 20, w: 120, h: 165, cor: '#11182c' },
    { x: 155, w: 140, h: 195, cor: '#0e1424' },
    { x: 315, w: 110, h: 150, cor: '#131c33' },
    { x: 445, w: 160, h: 205, cor: '#0c1221' },
    { x: 625, w: 150, h: 175, cor: '#121a30' }
  ];

  for (var i = 0; i < predios.length; i++) {
    var p = predios[i];
    var px = offsetX + p.x;
    var py = 250 - p.h;
    ctx.fillStyle = p.cor;
    ctx.fillRect(px, py, p.w, p.h);

    ctx.fillStyle = (i + indiceBloco) % 2 === 0 ? '#facc15' : '#38bdf8';
    for (var wy = py + 16; wy < 225; wy += 26) {
      for (var wx = px + 14; wx < px + p.w - 18; wx += 24) {
        if ((wx + wy + indiceBloco) % 3 !== 0) {
          ctx.fillRect(wx, wy, 10, 12);
        }
      }
    }
  }

  // 3. Muro / vitrines da calçada
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(offsetX, 225, 800, 35);
  ctx.fillStyle = '#00e88f';
  ctx.fillRect(offsetX, 223, 800, 3);

  // Letreiro neon decorativo
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(offsetX + 320, 185, 160, 28);
  ctx.strokeStyle = '#ff2a85';
  ctx.lineWidth = 2;
  ctx.strokeRect(offsetX + 320, 185, 160, 28);
  ctx.fillStyle = '#ff2a85';
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('GAMEDEV WEB', offsetX + 400, 204);
  ctx.textAlign = 'left';

  // 4. Calçada e meio-fio
  ctx.fillStyle = '#334155';
  ctx.fillRect(offsetX, 260, 800, 28);
  ctx.fillStyle = '#475569';
  for (var cx = 0; cx < 800; cx += 80) {
    ctx.fillRect(offsetX + cx, 260, 2, 28);
  }

  // 5. Asfalto da rua
  ctx.fillStyle = '#181b24';
  ctx.fillRect(offsetX, 288, 800, 162);

  // Faixas tracejadas da rua
  ctx.fillStyle = '#eab308';
  for (var fx = 25; fx < 800; fx += 110) {
    ctx.fillRect(offsetX + fx, 362, 55, 6);
  }
};

Fundo.prototype.desenhar = function () {
  this.desenharSegmento(-this.posicaoEmenda, 0);
  this.desenharSegmento(this.larguraSegmento - this.posicaoEmenda, 1);
};
