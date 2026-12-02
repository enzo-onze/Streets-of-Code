// ============================================================================
// CLASSE DO JOGADOR / HERÓI (Aula 4, Aula 5 e Aula 7 - heroi.js)
// Usa as linhas 0 a 4 de 'img/spritesheet.png':
//   Linha 0: HERÓI - PARADO (4 frames)
//   Linha 1: HERÓI - ANDANDO (6 frames)
//   Linha 2: HERÓI - SOCO (5 frames)
//   Linha 3: HERÓI - CHUTE (4 frames)
//   Linha 4: HERÓI - PULO (cols 0..2), RECEBENDO DANO (col 3), CAÍDO (col 4)
// ============================================================================

var DIRECAO_ESQUERDA = -1;
var DIRECAO_DIREITA = 1;

function Heroi(teclado, audio, spritesheet) {
  this.teclado = teclado;
  this.audio = audio;
  this.spritesheet = spritesheet;

  this.x = 120;
  this.y = 320;
  this.largura = 44;
  this.altura = 70;

  this.velocidade = 2.65;
  this.direcao = DIRECAO_DIREITA;

  // Atributos de combate
  this.hpMax = 160;
  this.hp = 160;
  this.pontos = 0;
  this.comboAtual = 0;

  // Física de pulo (eixo Z simulado)
  this.z = 0;
  this.velocidadeZ = 0;
  this.noChao = true;

  // Estados de ataque e dano
  this.atacando = false;
  this.chuteAereo = false;
  this.timerAtaque = 0;
  this.duracaoAtaqueMax = 12;
  this.etapaCombo = 0; // 1 = Jab, 2 = Direto, 3 = Chute Giratório
  this.janelaCombo = 0;
  this.acertouNesteGolpe = false;

  this.invulneravel = 0;
  this.hitstun = 0;
  this.cooldownAtaque = 0;
  this.bufferAtaque = false;
  this.especial = 0;
  this.especialMax = 100;
  this.escudoTimer = 0;
  this.boostAtaqueTimer = 0;
  this.velocidadeTimer = 0;
  this.frameIdle = 0;
  this.frameAnimacao = 0;
  this.andando = false;
}

Heroi.prototype.pular = function () {
  if (this.noChao && this.hp > 0 && this.hitstun <= 0) {
    this.noChao = false;
    this.atacando = false;
    this.chuteAereo = false;
    this.velocidadeZ = 8.4;
    if (this.audio) this.audio.somPulo();
  }
};

Heroi.prototype.atacar = function () {
  if (this.hp <= 0 || this.hitstun > 0) return;

  if (this.atacando || this.cooldownAtaque > 0) {
    if (this.noChao && !this.chuteAereo) {
      this.bufferAtaque = true;
    }
    return;
  }

  this.bufferAtaque = false;
  this.atacando = true;
  this.acertouNesteGolpe = false;

  if (!this.noChao) {
    this.chuteAereo = true;
    this.duracaoAtaqueMax = 24;
    this.timerAtaque = 24;
    if (this.audio) this.audio.somGolpeAr();
    return;
  }

  this.chuteAereo = false;
  if (this.janelaCombo > 0 && this.etapaCombo < 3) {
    this.etapaCombo++;
  } else {
    this.etapaCombo = 1;
  }

  if (this.etapaCombo === 3) {
    this.duracaoAtaqueMax = 30;
  } else if (this.etapaCombo === 2) {
    this.duracaoAtaqueMax = 24;
  } else {
    this.duracaoAtaqueMax = 22;
  }
  this.timerAtaque = this.duracaoAtaqueMax;
  this.janelaCombo = 0;

  if (this.audio) this.audio.somGolpeAr();
};

Heroi.prototype.usarEspecial = function () {
  if (this.hp <= 0 || this.hitstun > 0 || this.especial < this.especialMax) return null;

  this.especial = 0;
  this.atacando = true;
  this.acertouNesteGolpe = true;
  this.etapaCombo = 2;
  this.duracaoAtaqueMax = 16;
  this.timerAtaque = 16;
  this.cooldownAtaque = 10;

  if (this.audio) this.audio.somEspecial();

  return {
    x: this.direcao === DIRECAO_DIREITA ? this.x + this.largura : this.x - 34,
    y: this.y + 18,
    basePesY: this.y + this.altura,
    largura: 34,
    altura: 28,
    direcao: this.direcao,
    velocidade: 7.2,
    dano: this.boostAtaqueTimer > 0 ? 90 : 45,
    atingidos: []
  };
};

Heroi.prototype.receberDano = function (dano, direcaoEmpurrao) {
  if (this.invulneravel > 0 || this.hp <= 0) return;

  if (this.escudoTimer > 0) {
    this.invulneravel = 24;
    if (this.audio) this.audio.somEscudoBloqueio();
    return;
  }

  this.hp = Math.max(0, this.hp - dano);
  this.invulneravel = 54;
  this.hitstun = 14;
  this.atacando = false;
  this.comboAtual = 0;
  this.x = Math.max(10, Math.min(745, this.x + (direcaoEmpurrao || 0) * 18));

  if (this.audio) this.audio.somDano();
};

Heroi.prototype.atualizar = function (limitesChao) {
  this.frameIdle += 0.07;

  if (this.hp <= 0) return 0;

  if (this.invulneravel > 0) this.invulneravel--;
  if (this.hitstun > 0) this.hitstun--;
  if (this.cooldownAtaque > 0) this.cooldownAtaque--;
  if (this.escudoTimer > 0) this.escudoTimer--;
  if (this.boostAtaqueTimer > 0) this.boostAtaqueTimer--;
  if (this.velocidadeTimer > 0) this.velocidadeTimer--;
  if (this.janelaCombo > 0) this.janelaCombo--;

  if (this.atacando) {
    this.timerAtaque--;
    if (this.timerAtaque <= 0) {
      this.atacando = false;
      this.cooldownAtaque = this.chuteAereo ? 8 : (this.etapaCombo === 3 ? 18 : 4);
      if (!this.chuteAereo && this.etapaCombo < 3) {
        this.janelaCombo = 42;
      } else {
        this.janelaCombo = 0;
      }
      this.chuteAereo = false;
    }
  } else if (this.bufferAtaque && this.cooldownAtaque === 0 && this.hitstun <= 0) {
    this.atacar();
  }

  // Atualiza física do pulo
  if (!this.noChao) {
    this.z += this.velocidadeZ;
    this.velocidadeZ -= 0.26;
    if (this.z <= 0) {
      this.z = 0;
      this.velocidadeZ = 0;
      this.noChao = true;
      if (this.chuteAereo) {
        this.atacando = false;
        this.chuteAereo = false;
      }
    }
  }

  var dx = 0;
  var dy = 0;
  var velAtual = this.velocidadeTimer > 0 ? this.velocidade * 1.45 : this.velocidade;

  if ((!this.atacando || !this.noChao) && this.hitstun <= 0) {
    if (this.teclado.pressionada(SETA_ESQUERDA) || this.teclado.pressionada('a')) {
      dx = -velAtual;
      this.direcao = DIRECAO_ESQUERDA;
    }
    if (this.teclado.pressionada(SETA_DIREITA) || this.teclado.pressionada('d')) {
      dx = velAtual;
      this.direcao = DIRECAO_DIREITA;
    }
    if (this.teclado.pressionada(SETA_CIMA) || this.teclado.pressionada('w')) {
      dy = -velAtual * 0.75;
    }
    if (this.teclado.pressionada(SETA_BAIXO) || this.teclado.pressionada('s')) {
      dy = velAtual * 0.75;
    }
  }

  this.andando = dx !== 0 || dy !== 0;
  if (this.andando) {
    this.frameAnimacao += 0.16;
  } else {
    this.frameAnimacao = 0;
  }

  this.x += dx;
  this.y += dy;

  this.x = Math.max(12, Math.min(limitesChao.maxX - this.largura, this.x));
  this.y = Math.max(limitesChao.minY - this.altura, Math.min(limitesChao.maxY - this.altura, this.y));

  return dx;
};

Heroi.prototype.getHitbox = function () {
  return {
    x: this.x + 6,
    y: this.y - this.z + 6,
    largura: this.largura - 12,
    altura: this.altura - 6
  };
};

Heroi.prototype.getHitboxAtaque = function () {
  if (!this.atacando || this.acertouNesteGolpe) return null;

  var ehChuteAereo = !this.noChao && this.chuteAereo;
  if (!ehChuteAereo) {
    var progresso = 1 - this.timerAtaque / this.duracaoAtaqueMax;
    if (progresso < 0.15 || progresso > 0.90) return null;
  }
  var alcance = (this.etapaCombo === 3 || ehChuteAereo) ? 58 : 44;
  var alturaGolpe = (this.etapaCombo === 3 || ehChuteAereo) ? 28 : 22;
  var offsetY = (this.etapaCombo === 3 || ehChuteAereo) ? 24 : 18;

  var ax = this.direcao === DIRECAO_DIREITA
    ? this.x + this.largura - 4
    : this.x - alcance + 4;

  var danoBase = ehChuteAereo ? 22 : (this.etapaCombo === 3 ? 28 : 15);
  return {
    x: ax,
    y: this.y - this.z + offsetY,
    largura: alcance,
    altura: alturaGolpe,
    dano: this.boostAtaqueTimer > 0 ? danoBase * 2 : danoBase,
    finalizador: this.etapaCombo === 3 || ehChuteAereo
  };
};

// Seleciona (linha, coluna) no spritesheet de acordo com o estado atual do Herói
Heroi.prototype.selecionarQuadroSprite = function () {
  // Derrotado (Linha 4, Coluna 4 = CAÍDO)
  if (this.hp <= 0) {
    return { linha: 4, coluna: 4 };
  }

  // Recebendo dano (Linha 4, Coluna 3 = RECEBENDO DANO)
  if (this.hitstun > 0) {
    return { linha: 4, coluna: 3 };
  }

  // Voadora no ar (Linha 4, Coluna 5)
  if (!this.noChao && this.atacando && this.chuteAereo) {
    return { linha: 4, coluna: 5 };
  }

  // Ataques (Combo 1 e 2 = Linha 2 Soco; Combo 3 = Linha 3 Chute)
  if (this.atacando) {
    var progresso = 1 - this.timerAtaque / this.duracaoAtaqueMax;
    if (this.etapaCombo === 3) {
      var colChute = Math.min(3, Math.floor(progresso * 4));
      return { linha: 3, coluna: colChute };
    } else if (this.etapaCombo === 2) {
      var colDireto = Math.min(4, 1 + Math.floor(progresso * 4));
      return { linha: 2, coluna: colDireto };
    } else {
      var colJab = Math.min(2, Math.floor(progresso * 3));
      return { linha: 2, coluna: colJab };
    }
  }

  // Pulando no ar (Linha 4, Colunas 0..2)
  if (!this.noChao) {
    var colPulo = this.velocidadeZ > 3 ? 0 : this.velocidadeZ > -3 ? 1 : 2;
    return { linha: 4, coluna: colPulo };
  }

  // Andando (Linha 1, Colunas 0..5)
  if (this.andando) {
    return { linha: 1, coluna: Math.floor(this.frameAnimacao) % 6 };
  }

  // Parado / Idle (Linha 0, Colunas 0..3)
  return { linha: 0, coluna: Math.floor(this.frameIdle) % 4 };
};

Heroi.prototype.desenhar = function (ctx) {
  if (this.hp > 0 && this.invulneravel > 0 && Math.floor(this.invulneravel / 3) % 2 === 0) {
    return;
  }

  // 1. Sombra fixa no asfalto
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.beginPath();
  ctx.ellipse(this.x + this.largura / 2, this.y + this.altura, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. Posiciona nos pés do personagem e aplica espelhamento horizontal (ctx.scale)
  ctx.save();
  var centroX = this.x + this.largura / 2;
  var pesY = this.y + this.altura - this.z;

  ctx.translate(centroX, pesY);
  if (this.direcao === DIRECAO_ESQUERDA) {
    ctx.scale(-1, 1);
  }

  var quadro = this.selecionarQuadroSprite();
  var desenhouSprite =
    this.spritesheet &&
    this.spritesheet.desenharQuadro(ctx, quadro.linha, quadro.coluna, 1.0);

  // Fallback geométrico caso a imagem ainda não tenha carregado
  if (!desenhouSprite) {
    ctx.fillStyle = '#00e88f';
    ctx.fillRect(-15, -52, 30, 26);
    ctx.fillStyle = '#fed7aa';
    ctx.fillRect(-10, -68, 20, 16);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-11, -65, 22, 4);
  }

  ctx.restore();

  // Aura de velocidade (verde-água)
  if (this.velocidadeTimer > 0 && (this.velocidadeTimer > 90 || Math.floor(this.velocidadeTimer / 6) % 2 === 0)) {
    ctx.save();
    ctx.strokeStyle = 'rgba(0, 232, 143, 0.85)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(centroX, this.y + this.altura, 25, 7, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Aura de boost de ataque (laranja/dourado)
  if (this.boostAtaqueTimer > 0 && (this.boostAtaqueTimer > 90 || Math.floor(this.boostAtaqueTimer / 6) % 2 === 0)) {
    ctx.save();
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(centroX, this.y + this.altura, 28, 9, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Aura de escudo protetor (ciano)
  if (this.escudoTimer > 0 && (this.escudoTimer > 90 || Math.floor(this.escudoTimer / 6) % 2 === 0)) {
    ctx.save();
    ctx.fillStyle = 'rgba(56, 189, 248, 0.18)';
    ctx.strokeStyle = 'rgba(103, 232, 249, 0.9)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(centroX, pesY - 36, 30, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
};
