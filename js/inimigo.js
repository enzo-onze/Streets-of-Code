// ============================================================================
// CLASSE DE INIMIGOS E CHEFE (Aula 7 e Aula 9 - inimigo.js)
// Usa as linhas 5 a 7 de 'img/spritesheet.png':
//   Linha 5: INIMIGO PUNK (cols 0..2 andando, cols 3..5 atacando)
//   Linha 6: INIMIGO BRAWLER (cols 0..2 andando, cols 3..5 atacando)
//   Linha 7: CHEFE TITAN (cols 0..3 andando, cols 4..6 atacando)
// ============================================================================

function Inimigo(x, y, tipo, audio, spritesheet, opcoes) {
  this.x = x;
  this.y = y;
  this.tipo = tipo || 'punk';
  this.audio = audio;
  this.spritesheet = spritesheet;
  var opts = opcoes || {};
  var nivelOnda = opts.nivelOnda || 1;
  var fatorEscala = 1 + Math.min(0.6, Math.floor((nivelOnda - 1) / 3) * 0.1);

  if (this.tipo === 'boss') {
    this.nome = 'DOMINIK';
    this.largura = 58;
    this.altura = 90;
    this.hpMax = Math.round(220 * fatorEscala);
    this.velocidade = Math.min(1.65, 1.2 + (nivelOnda - 1) * 0.02);
    this.dano = 12;
    this.corRoupa = '#9333ea';
    this.pontos = 500;
    this.linhaSprite = 7;
  } else if (this.tipo === 'tanque') {
    this.nome = 'TANQUE';
    this.largura = 48;
    this.altura = 82;
    this.hpMax = Math.round(135 * fatorEscala);
    this.velocidade = Math.min(1.2, 0.82 + (nivelOnda - 1) * 0.015);
    this.dano = 10;
    this.corRoupa = '#38bdf8';
    this.pontos = 300;
    this.linhaSprite = 6;
  } else if (this.tipo === 'atirador') {
    this.nome = 'ATIRADOR';
    this.largura = 42;
    this.altura = 70;
    this.hpMax = Math.round(50 * fatorEscala);
    this.velocidade = Math.min(1.6, 1.15 + (nivelOnda - 1) * 0.02);
    this.dano = 4;
    this.corRoupa = '#10b981';
    this.pontos = 180;
    this.linhaSprite = 5;
  } else if (this.tipo === 'brawler') {
    this.nome = 'BRAWLER';
    this.largura = 46;
    this.altura = 80;
    this.hpMax = Math.round(80 * fatorEscala);
    this.velocidade = Math.min(1.55, 1.05 + (nivelOnda - 1) * 0.02);
    this.dano = 7;
    this.corRoupa = '#ea580c';
    this.pontos = 200;
    this.linhaSprite = 6;
  } else if (this.tipo === 'saltador') {
    this.nome = 'SALTADOR';
    this.largura = 42;
    this.altura = 70;
    this.hpMax = Math.round(45 * fatorEscala);
    this.velocidade = Math.min(2.1, 1.55 + (nivelOnda - 1) * 0.025);
    this.dano = 5;
    this.corRoupa = '#facc15';
    this.pontos = 160;
    this.linhaSprite = 5;
  } else {
    this.nome = 'STREET PUNK';
    this.largura = 42;
    this.altura = 70;
    this.hpMax = Math.round(45 * fatorEscala);
    this.velocidade = Math.min(1.9, 1.35 + (nivelOnda - 1) * 0.025);
    this.dano = 5;
    this.corRoupa = '#e11d48';
    this.pontos = 100;
    this.linhaSprite = 5;
  }

  this.veloz = !!opts.veloz;
  if (this.veloz) {
    this.velocidade *= 1.55;
    this.pontos = Math.round(this.pontos * 1.25);
    this.corRoupa = '#ef4444';
  }

  this.hp = this.hpMax;
  this.direcao = -1;
  this.ladoAlvo = opts.ladoAlvo || (Math.random() < 0.5 ? 1 : -1);
  this.offsetY = opts.offsetY || 0;
  this.z = 0;
  this.velocidadeZ = 0;
  this.cooldownPulo = 20 + Math.floor(Math.random() * 25);
  this.hitstun = 0;
  this.atordoado = 0;
  this.duracaoAtordoadoMax = 1;
  this.flashDano = 0;
  this.cooldownAtaque = 28 + Math.floor(Math.random() * 18);
  this.atacando = false;
  this.disparoPendente = false;
  this.timerAtaque = 0;
  this.duracaoAtaqueMax = 18;
  this.frame = 0;
  this.andando = false;
}

Inimigo.prototype.receberDano = function (dano, direcaoGolpe, empurraoForte) {
  this.hp = Math.max(0, this.hp - dano);
  this.flashDano = 10;

  // Chefe e Tanque têm armadura contra golpes leves; Brawler não é interrompido durante ataque por golpe leve
  if ((this.tipo === 'boss' || this.tipo === 'tanque') && !empurraoForte) {
    return;
  }
  if (this.tipo === 'brawler' && this.atacando && !empurraoForte) {
    return;
  }

  this.hitstun = (this.tipo === 'boss' || this.tipo === 'tanque') ? 6 : (this.tipo === 'brawler' ? 8 : 10);
  this.atacando = false;
  this.disparoPendente = false;
  this.x += direcaoGolpe * (empurraoForte ? 24 : 4);

  if (empurraoForte) {
    this.duracaoAtordoadoMax = this.tipo === 'boss' ? 90 : 150;
    this.atordoado = this.duracaoAtordoadoMax;
  }
};

Inimigo.prototype.atualizar = function (heroi, limitesChao) {
  if (this.hp <= 0) return;

  if (this.flashDano > 0) {
    this.flashDano--;
  }

  if (this.atordoado > 0) {
    this.atordoado--;
    this.andando = false;
    this.atacando = false;
    if (this.z > 0) {
      this.z = Math.max(0, this.z - 4);
      this.velocidadeZ = 0;
    }
    return;
  }

  // Física de pulo do inimigo Saltador
  if (this.tipo === 'saltador') {
    if (this.z > 0 || this.velocidadeZ > 0) {
      this.z += this.velocidadeZ;
      this.velocidadeZ -= 0.30;
      if (this.z <= 0) {
        this.z = 0;
        this.velocidadeZ = 0;
      }
    } else {
      this.cooldownPulo--;
      if (this.cooldownPulo <= 0 && !this.atacando && this.hitstun <= 0) {
        this.velocidadeZ = 7.4;
        this.cooldownPulo = 40 + Math.floor(Math.random() * 35);
      }
    }
  }

  if (this.hitstun > 0) {
    this.hitstun--;
    this.andando = false;
    return;
  }

  if (this.cooldownAtaque > 0) {
    this.cooldownAtaque--;
  }

  if (this.atacando) {
    this.timerAtaque--;
    if (this.tipo === 'atirador' && this.timerAtaque === 12) {
      this.disparoPendente = true;
    }
    if (this.timerAtaque <= 0) {
      this.atacando = false;
    }
    return;
  }

  var centroInimigoX = this.x + this.largura / 2;
  var centroHeroiX = heroi.x + heroi.largura / 2;
  var peInimigoY = this.y + this.altura;
  var peHeroiY = heroi.y + heroi.altura;

  var distHeroiX = centroHeroiX - centroInimigoX;
  var distHeroiY = peHeroiY - peInimigoY;
  this.direcao = distHeroiX >= 0 ? 1 : -1;

  var moveu = false;

  if (this.tipo === 'atirador') {
    var absX = Math.abs(distHeroiX);
    if (absX < 150) {
      this.x -= Math.sign(distHeroiX || 1) * this.velocidade;
      moveu = true;
    } else if (absX > 280) {
      this.x += Math.sign(distHeroiX) * this.velocidade;
      moveu = true;
    }
    this.x = Math.max(18, Math.min(limitesChao.maxX - this.largura, this.x));

    if (Math.abs(distHeroiY) > 10) {
      this.y += Math.sign(distHeroiY) * (this.velocidade * 0.8);
      moveu = true;
    }
    this.y = Math.max(limitesChao.minY - this.altura, Math.min(limitesChao.maxY - this.altura, this.y));

    this.andando = moveu;
    this.frame += moveu ? 0.12 : 0.04;

    if (absX >= 110 && absX <= 420 && Math.abs(distHeroiY) <= 22 && this.cooldownAtaque === 0) {
      this.atacando = true;
      this.duracaoAtaqueMax = 28;
      this.timerAtaque = this.duracaoAtaqueMax;
      this.cooldownAtaque = 165;
    }
    return;
  }

  var distanciaIdealX = this.tipo === 'boss' ? 48 : 38;
  var alvoX = centroHeroiX + this.ladoAlvo * distanciaIdealX;
  var alvoY = peHeroiY + this.offsetY;

  var diffAlvoX = alvoX - centroInimigoX;
  var diffAlvoY = alvoY - peInimigoY;

  if (Math.abs(diffAlvoX) > 6) {
    this.x += Math.sign(diffAlvoX) * this.velocidade;
    moveu = true;
  }

  // Se estiver contornando o herói para o lado oposto, desvia em Y para não entrar direto no soco
  if (Math.sign(distHeroiX) === this.ladoAlvo && Math.abs(distHeroiX) < 60 && Math.abs(distHeroiY) < 28) {
    var desvioY = peInimigoY < 358 ? 1 : -1;
    this.y += desvioY * (this.velocidade * 0.85);
    moveu = true;
  } else if (Math.abs(diffAlvoY) > 8) {
    this.y += Math.sign(diffAlvoY) * (this.velocidade * 0.75);
    moveu = true;
  }

  this.y = Math.max(limitesChao.minY - this.altura, Math.min(limitesChao.maxY - this.altura, this.y));

  this.andando = moveu;
  if (moveu) {
    this.frame += this.veloz ? 0.18 : 0.12;
  } else {
    this.frame += 0.04;
  }

  if (Math.abs(distHeroiX) <= distanciaIdealX + 12 && Math.abs(distHeroiY) <= 20 && this.cooldownAtaque === 0) {
    this.atacando = true;
    this.duracaoAtaqueMax = 22;
    this.timerAtaque = this.duracaoAtaqueMax;
    this.cooldownAtaque = this.tipo === 'boss' ? 52 : (this.tipo === 'tanque' ? 68 : (this.tipo === 'brawler' ? 64 : 58));
  }
};

Inimigo.prototype.getHitbox = function () {
  return {
    x: this.x + 6,
    y: this.y - this.z + 6,
    largura: this.largura - 12,
    altura: this.altura - 6
  };
};

Inimigo.prototype.getHitboxAtaque = function () {
  if (this.tipo === 'atirador' || this.z >= 24) return null;
  if (!this.atacando || this.timerAtaque > 11) return null;
  var alcance = this.tipo === 'boss' ? 44 : 34;
  var ax = this.direcao === 1 ? this.x + this.largura - 4 : this.x - alcance + 4;
  return {
    x: ax,
    y: this.y - this.z + 22,
    largura: alcance,
    altura: 22
  };
};

Inimigo.prototype.selecionarColunaSprite = function () {
  if (this.tipo === 'boss') {
    if (this.atacando) {
      var progBoss = 1 - this.timerAtaque / this.duracaoAtaqueMax;
      return Math.min(6, 4 + Math.floor(progBoss * 3));
    }
    return Math.floor(this.frame) % 4;
  }

  // Punk e Brawler: cols 0..2 caminhada/guarda, cols 3..5 ataque
  if (this.atacando) {
    var prog = 1 - this.timerAtaque / this.duracaoAtaqueMax;
    return Math.min(5, 3 + Math.floor(prog * 3));
  }
  return Math.floor(this.frame) % 3;
};

Inimigo.prototype.desenhar = function (ctx) {
  // Sombra
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.beginPath();
  ctx.ellipse(this.x + this.largura / 2, this.y + this.altura, this.largura * 0.48, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  var centroX = this.x + this.largura / 2;
  var pesY = this.y + this.altura - this.z;

  ctx.translate(centroX, pesY);
  if (this.direcao === -1) {
    ctx.scale(-1, 1);
  }

  // Animação de queda / atordoamento no chão ao levar finalizador de combo
  if (this.atordoado > 0) {
    var fatorQueda = 1;
    var decorrido = this.duracaoAtordoadoMax - this.atordoado;
    if (decorrido < 10) {
      fatorQueda = decorrido / 10;
    } else if (this.atordoado < 18) {
      fatorQueda = this.atordoado / 18;
    }
    ctx.rotate(-1.25 * fatorQueda);
  }

  // Flash branco ao receber golpe ou coloração especial por variante
  if (this.flashDano > 0 || this.hitstun > 0) {
    ctx.filter = 'brightness(2.4)';
  } else if (this.veloz) {
    ctx.filter = 'sepia(0.85) saturate(4.5) hue-rotate(-48deg) brightness(1.05)';
  } else if (this.tipo === 'atirador') {
    ctx.filter = 'hue-rotate(135deg) saturate(1.9) brightness(1.08)';
  } else if (this.tipo === 'saltador') {
    ctx.filter = 'sepia(0.85) saturate(5) hue-rotate(12deg) brightness(1.15)';
  } else if (this.tipo === 'tanque') {
    ctx.filter = 'hue-rotate(190deg) saturate(1.3) brightness(0.92)';
  }

  var coluna = this.selecionarColunaSprite();
  var desenhouSprite =
    this.spritesheet &&
    this.spritesheet.desenharQuadro(ctx, this.linhaSprite, coluna, 1.0);

  if (!desenhouSprite) {
    ctx.fillStyle = this.hitstun > 0 ? '#ffffff' : this.corRoupa;
    ctx.fillRect(-15, -52, 30, 26);
    ctx.fillStyle = '#fdba74';
    ctx.fillRect(-10, -68, 20, 16);
  }

  ctx.restore();

  // Estrelas de atordoamento girando acima do inimigo caído/atordoado
  if (this.atordoado > 0) {
    var tempoEstrela = this.atordoado * 0.16;
    var baseEstrelaY = this.y + this.altura * 0.45;
    ctx.save();
    ctx.fillStyle = '#facc15';
    for (var s = 0; s < 3; s++) {
      var ang = tempoEstrela + (s * Math.PI * 2) / 3;
      var sx = centroX + Math.cos(ang) * 18;
      var sy = baseEstrelaY + Math.sin(ang) * 6;
      ctx.beginPath();
      ctx.arc(sx, sy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Mini barra de vida acima de inimigos comuns
  if (this.tipo !== 'boss' && this.hp < this.hpMax) {
    var bw = 40;
    var bx = this.x + (this.largura - bw) / 2;
    var by = this.y - 10;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(bx, by, bw, 5);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(bx, by, bw * (this.hp / this.hpMax), 5);
  }
};
