// ============================================================================
// GERENCIADOR DE SPRITESHEET E RECORTE / CLIPPING (Aula 7 e Aula 9)
// Recorta quadros individuais de 'img/spritesheet.png' (7 colunas x 8 linhas,
// cada célula com 136x104 px) usando os 9 parâmetros de ctx.drawImage().
// ============================================================================

function Spritesheet(imagem, linhas, colunas) {
  this.imagem = imagem;
  this.linhas = linhas || 8;
  this.colunas = colunas || 7;
  this.larguraQuadro = 136;
  this.alturaQuadro = 104;
}

Spritesheet.prototype.pronta = function () {
  return this.imagem && this.imagem.complete && this.imagem.naturalWidth > 0;
};

// Desenha o quadro (linha, coluna) ancorando o tronco em x=0 e os pés em y=0
Spritesheet.prototype.desenharQuadro = function (ctx, linha, coluna, escala) {
  if (!this.pronta()) return false;

  var esc = escala || 1;
  var sx = coluna * this.larguraQuadro;
  var sy = linha * this.alturaQuadro;

  // Ponto de ancoragem normalizado dentro da célula 136x104:
  // tronco centralizado em x=54 e sola dos pés em y=98
  var anchorX = 54 * esc;
  var anchorY = 98 * esc;
  var destW = this.larguraQuadro * esc;
  var destH = this.alturaQuadro * esc;

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    this.imagem,
    sx,
    sy,
    this.larguraQuadro,
    this.alturaQuadro,
    -anchorX,
    -anchorY,
    destW,
    destH
  );

  return true;
};
