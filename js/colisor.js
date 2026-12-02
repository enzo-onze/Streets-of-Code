// ============================================================================
// DETECÇÃO DE COLISÃO AABB E PROFUNDIDADE 2.5D (Aula 7 e Aula 9 - colisor.js)
// ============================================================================

function Colisor() {
  this.mostrarHitboxes = false;
}

Colisor.prototype.colidiu = function (a, b) {
  return (
    a.x < b.x + b.largura &&
    a.x + a.largura > b.x &&
    a.y < b.y + b.altura &&
    a.y + a.altura > b.y
  );
};

Colisor.prototype.mesmaFaixaProfundidade = function (entidadeA, entidadeB, tolerancia) {
  var tol = tolerancia || 22;
  var peA = entidadeA.y + entidadeA.altura;
  var peB = entidadeB.y + entidadeB.altura;
  return Math.abs(peA - peB) <= tol;
};

Colisor.prototype.desenharCaixa = function (ctx, caixa, cor, rotulo) {
  if (!this.mostrarHitboxes || !caixa) return;

  ctx.save();
  ctx.strokeStyle = cor;
  ctx.lineWidth = 2;
  ctx.strokeRect(caixa.x, caixa.y, caixa.largura, caixa.altura);

  if (rotulo) {
    ctx.fillStyle = cor;
    ctx.font = 'bold 10px monospace';
    ctx.fillText(rotulo, caixa.x, caixa.y - 4);
  }
  ctx.restore();
};
