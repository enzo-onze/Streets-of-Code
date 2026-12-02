// ============================================================================
// ITENS COLETÁVEIS DE CURA (Aula 7 - Colisão com Item)
// ============================================================================

function ItemCura(x, y, tipo) {
  this.x = x;
  this.y = y;
  this.largura = 26;
  this.altura = 22;
  this.tipo = tipo || 'pizza';
  if (this.tipo === 'pizza') {
    this.cura = 25;
  } else if (this.tipo === 'hamburguer') {
    this.cura = 45;
  } else if (this.tipo === 'bolo') {
    this.cura = 100;
  } else {
    this.cura = 0;
  }
  this.coletado = false;
  this.tempo = 0;
}

ItemCura.prototype.atualizar = function () {
  this.tempo += 0.1;
};

ItemCura.prototype.getHitbox = function () {
  return {
    x: this.x,
    y: this.y,
    largura: this.largura,
    altura: this.altura
  };
};

ItemCura.prototype.desenhar = function (ctx) {
  var flutuacao = Math.sin(this.tempo) * 3;
  var drawY = this.y + flutuacao;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(this.x + this.largura / 2, this.y + this.altura, 12, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  if (this.tipo === 'pizza') {
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(this.x + 2, drawY + 18);
    ctx.lineTo(this.x + 24, drawY + 10);
    ctx.lineTo(this.x + 8, drawY + 2);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#b45309';
    ctx.fillRect(this.x + 2, drawY + 2, 5, 16);
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(this.x + 12, drawY + 10, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (this.tipo === 'hamburguer') {
    // Pão superior
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(this.x + 13, drawY + 9, 10, Math.PI, 0);
    ctx.fill();
    // Alface
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(this.x + 2, drawY + 9, 22, 3);
    // Carne + Queijo
    ctx.fillStyle = '#78350f';
    ctx.fillRect(this.x + 3, drawY + 12, 20, 4);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(this.x + 5, drawY + 12, 16, 2);
    // Pão inferior
    ctx.fillStyle = '#d97706';
    ctx.fillRect(this.x + 3, drawY + 16, 20, 4);
  } else if (this.tipo === 'bolo') {
    // Base do bolo
    ctx.fillStyle = '#f472b6';
    ctx.fillRect(this.x + 3, drawY + 9, 20, 11);
    // Cobertura branca
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(this.x + 3, drawY + 6, 20, 5);
    // Recheio
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(this.x + 3, drawY + 14, 20, 2);
    // Cereja no topo
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(this.x + 13, drawY + 4, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (this.tipo === 'escudo') {
    // Escudo protetor (ciano/azul)
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.moveTo(this.x + 13, drawY + 1);
    ctx.lineTo(this.x + 23, drawY + 5);
    ctx.lineTo(this.x + 21, drawY + 14);
    ctx.lineTo(this.x + 13, drawY + 21);
    ctx.lineTo(this.x + 5, drawY + 14);
    ctx.lineTo(this.x + 3, drawY + 5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#67e8f9';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(this.x + 11, drawY + 6, 4, 9);
    ctx.fillRect(this.x + 9, drawY + 9, 8, 3);
  } else if (this.tipo === 'forca') {
    // Boost de ataque (dourado/laranja)
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(this.x + 13, drawY + 11, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Raio de força
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.moveTo(this.x + 15, drawY + 4);
    ctx.lineTo(this.x + 9, drawY + 12);
    ctx.lineTo(this.x + 13, drawY + 12);
    ctx.lineTo(this.x + 11, drawY + 18);
    ctx.lineTo(this.x + 17, drawY + 10);
    ctx.lineTo(this.x + 13, drawY + 10);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = '#06b6d4';
    ctx.fillRect(this.x + 6, drawY + 2, 14, 18);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(this.x + 6, drawY + 2, 14, 3);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(this.x + 10, drawY + 8, 6, 6);
  }
};
