// ============================================================================
// MOTOR DO GAME LOOP E GERENCIAMENTO DE ONDAS (Aula 3, Aula 4 e Aula 9)
// ============================================================================

function Animacao(canvas, teclado, colisor, audio, spritesheet) {
  this.canvas = canvas;
  this.context = canvas.getContext('2d');
  this.teclado = teclado;
  this.colisor = colisor;
  this.audio = audio;
  this.spritesheet = spritesheet;

  this.fundo = new Fundo(this.context);
  this.painel = new Painel(this.context);

  this.limitesChao = {
    minY: 278,
    maxY: 438,
    maxX: 785
  };

  this.resetar();
}

Animacao.prototype.resetar = function () {
  this.heroi = new Heroi(this.teclado, this.audio, this.spritesheet);
  this.inimigos = [];
  this.itens = [];
  this.projeteis = [];
  this.projeteisInimigos = [];
  this.particulas = [];

  this.ondaAtual = 0;
  this.aguardandoAvanco = false;
  this.distanciaAvancada = 0;
  this.estado = 'INICIO';

  this.iniciarProximaOnda();
};

Animacao.prototype.gerarConfiguracaoOnda = function (numeroOnda) {
  var configuracao = [];
  var ehOndaChefe = numeroOnda % 5 === 0;
  var qtdComuns = Math.min(10, 1 + Math.ceil(numeroOnda * 0.6));
  var chanceBrawler = numeroOnda < 2 ? 0 : Math.min(0.65, 0.2 + (numeroOnda - 2) * 0.08);

  var qtdAtiradores = 0;
  var maxAtiradores = numeroOnda >= 8 ? 2 : 1;

  for (var i = 0; i < qtdComuns; i++) {
    var rTipo = Math.random();
    var tipo = 'punk';
    if (numeroOnda >= 4 && rTipo < 0.18) {
      tipo = 'tanque';
    } else if (numeroOnda >= 3 && qtdAtiradores < maxAtiradores && rTipo < 0.32) {
      tipo = 'atirador';
      qtdAtiradores++;
    } else if (rTipo < 0.32 + chanceBrawler) {
      tipo = 'brawler';
    }

    var altura = (tipo === 'brawler' || tipo === 'tanque') ? 82 : 70;
    var minY = this.limitesChao.minY;
    var maxY = this.limitesChao.maxY - altura;
    var y = Math.floor(minY + Math.random() * (maxY - minY));

    // A partir da onda 2, metade dos inimigos flanqueia pela esquerda
    var virPelaEsquerda = numeroOnda >= 2 && (i % 2 === 1);
    var ladoAlvo = virPelaEsquerda ? -1 : 1;
    var x = virPelaEsquerda
      ? -50 - Math.floor(i / 2) * 55 - Math.floor(Math.random() * 20)
      : 760 + Math.floor(i / 2) * 55 + Math.floor(Math.random() * 25);

    var chanceVeloz = numeroOnda < 2 ? 0 : Math.min(0.4, 0.18 + (numeroOnda - 2) * 0.03);
    var ehVeloz = (tipo === 'punk' || tipo === 'brawler') && Math.random() < chanceVeloz;

    configuracao.push({
      x: x,
      y: y,
      tipo: tipo,
      opcoes: {
        nivelOnda: numeroOnda,
        ladoAlvo: ladoAlvo,
        offsetY: ((i % 3) - 1) * 8,
        veloz: ehVeloz
      }
    });
  }

  if (ehOndaChefe) {
    var yChefe = Math.floor(this.limitesChao.minY + Math.random() * (this.limitesChao.maxY - 90 - this.limitesChao.minY));
    configuracao.push({
      x: 820,
      y: yChefe,
      tipo: 'boss',
      opcoes: {
        nivelOnda: numeroOnda,
        ladoAlvo: 1
      }
    });
  }

  // Inimigo amarelo saltador: menor frequência, sempre em dupla (um de cada lado da tela)
  if (numeroOnda >= 4 && Math.random() < 0.22) {
    var minYSalt = this.limitesChao.minY;
    var maxYSalt = this.limitesChao.maxY - 70;
    var yEsq = Math.floor(minYSalt + Math.random() * (maxYSalt - minYSalt));
    var yDir = Math.floor(minYSalt + Math.random() * (maxYSalt - minYSalt));

    configuracao.push({
      x: -55,
      y: yEsq,
      tipo: 'saltador',
      opcoes: {
        nivelOnda: numeroOnda,
        ladoAlvo: -1
      }
    });
    configuracao.push({
      x: 815,
      y: yDir,
      tipo: 'saltador',
      opcoes: {
        nivelOnda: numeroOnda,
        ladoAlvo: 1
      }
    });
  }

  return configuracao;
};

Animacao.prototype.iniciarProximaOnda = function () {
  this.ondaAtual++;
  var configuracao = this.gerarConfiguracaoOnda(this.ondaAtual);

  for (var i = 0; i < configuracao.length; i++) {
    var cfg = configuracao[i];
    this.inimigos.push(new Inimigo(cfg.x, cfg.y, cfg.tipo, this.audio, this.spritesheet, cfg.opcoes));
  }

  this.aguardandoAvanco = false;
  this.distanciaAvancada = 0;
};

Animacao.prototype.dispararEspecial = function () {
  if (this.estado !== 'JOGANDO') return;
  var proj = this.heroi.usarEspecial();
  if (proj) {
    this.projeteis.push(proj);
    this.criarParticulasImpacto(proj.x + proj.largura / 2, proj.y + proj.altura / 2, '#38bdf8');
  }
};

Animacao.prototype.sortearTipoItem = function () {
  var r = Math.random();
  if (r < 0.28) return 'pizza';
  if (r < 0.48) return 'hamburguer';
  if (r < 0.55) return 'bolo';
  if (r < 0.70) return 'energetico';
  if (r < 0.85) return 'escudo';
  return 'forca';
};

Animacao.prototype.criarParticulasImpacto = function (x, y, cor) {
  for (var i = 0; i < 8; i++) {
    this.particulas.push({
      x: x,
      y: y,
      dx: (Math.random() - 0.5) * 7,
      dy: (Math.random() - 0.5) * 7,
      vida: 14,
      cor: cor || '#facc15'
    });
  }
};

Animacao.prototype.atualizar = function () {
  if (this.estado !== 'JOGANDO') {
    this.heroi.frameIdle += 0.1;
    return;
  }

  var dxHeroi = this.heroi.atualizar(this.limitesChao);

  // Rolagem horizontal do cenário quando a onda foi limpa e o jogador avança
  if (this.aguardandoAvanco && dxHeroi > 0 && this.heroi.x > 420) {
    this.heroi.x -= dxHeroi;
    this.fundo.avancar(dxHeroi);
    this.distanciaAvancada += dxHeroi;

    for (var k = 0; k < this.itens.length; k++) {
      this.itens[k].x -= dxHeroi;
    }

    if (this.distanciaAvancada >= 260) {
      this.iniciarProximaOnda();
    }
  }

  var caixaAtaqueHeroi = this.heroi.getHitboxAtaque();

  for (var i = this.inimigos.length - 1; i >= 0; i--) {
    var inimigo = this.inimigos[i];
    inimigo.atualizar(this.heroi, this.limitesChao);

    // 1. Golpe do Herói acertando Inimigo
    if (
      caixaAtaqueHeroi &&
      this.colisor.colidiu(caixaAtaqueHeroi, inimigo.getHitbox()) &&
      this.colisor.mesmaFaixaProfundidade(this.heroi, inimigo, 24)
    ) {
      this.heroi.acertouNesteGolpe = true;
      this.heroi.comboAtual++;
      this.heroi.especial = Math.min(
        this.heroi.especialMax,
        this.heroi.especial + (caixaAtaqueHeroi.finalizador ? 20 : 12)
      );
      inimigo.receberDano(caixaAtaqueHeroi.dano, this.heroi.direcao, caixaAtaqueHeroi.finalizador);
      this.audio.somAcerto(caixaAtaqueHeroi.finalizador);
      this.criarParticulasImpacto(
        inimigo.x + inimigo.largura / 2,
        inimigo.y + 28,
        caixaAtaqueHeroi.finalizador ? '#ef4444' : '#facc15'
      );

      if (inimigo.hp <= 0) {
        this.heroi.pontos += inimigo.pontos;
        this.audio.somDerrotaInimigo();

        if (Math.random() < 0.42) {
          this.itens.push(new ItemCura(inimigo.x, inimigo.y + inimigo.altura - 22, this.sortearTipoItem()));
        }

        this.inimigos.splice(i, 1);
        continue;
      }
    }

    // Disparo de projétil do Atirador
    if (inimigo.disparoPendente) {
      inimigo.disparoPendente = false;
      this.projeteisInimigos.push({
        x: inimigo.direcao === 1 ? inimigo.x + inimigo.largura : inimigo.x - 18,
        y: inimigo.y + 24,
        basePesY: inimigo.y + inimigo.altura,
        largura: 18,
        altura: 12,
        direcao: inimigo.direcao,
        velocidade: 3.8,
        dano: inimigo.dano
      });
      this.audio.somGolpeAr();
    }

    // 2. Golpe do Inimigo acertando Herói
    var caixaAtaqueInimigo = inimigo.getHitboxAtaque();
    if (
      caixaAtaqueInimigo &&
      this.heroi.noChao &&
      this.colisor.colidiu(caixaAtaqueInimigo, this.heroi.getHitbox()) &&
      this.colisor.mesmaFaixaProfundidade(inimigo, this.heroi, 20)
    ) {
      this.heroi.receberDano(inimigo.dano, inimigo.direcao);
      this.criarParticulasImpacto(this.heroi.x + 22, this.heroi.y + 28, '#ef4444');
    }
  }

  // 3.5 Projéteis dos inimigos Atiradores (pular desvia!)
  for (var pe = this.projeteisInimigos.length - 1; pe >= 0; pe--) {
    var projE = this.projeteisInimigos[pe];
    projE.x += projE.direcao * projE.velocidade;

    var faixaProfHeroi = Math.abs(projE.basePesY - (this.heroi.y + this.heroi.altura)) <= 24;
    if (
      this.heroi.z < 28 &&
      faixaProfHeroi &&
      this.colisor.colidiu(projE, this.heroi.getHitbox())
    ) {
      this.heroi.receberDano(projE.dano, projE.direcao);
      this.criarParticulasImpacto(this.heroi.x + 22, this.heroi.y + 28, '#f97316');
      this.projeteisInimigos.splice(pe, 1);
      continue;
    }

    if (projE.x < -40 || projE.x > this.canvas.width + 40) {
      this.projeteisInimigos.splice(pe, 1);
    }
  }

  // 3. Projéteis do Especial
  for (var pr = this.projeteis.length - 1; pr >= 0; pr--) {
    var proj = this.projeteis[pr];
    proj.x += proj.direcao * proj.velocidade;

    for (var ie = this.inimigos.length - 1; ie >= 0; ie--) {
      var ini = this.inimigos[ie];
      if (proj.atingidos.indexOf(ini) !== -1) continue;

      var faixaProf = Math.abs(proj.basePesY - (ini.y + ini.altura)) <= 36;
      if (faixaProf && this.colisor.colidiu(proj, ini.getHitbox())) {
        proj.atingidos.push(ini);
        ini.receberDano(proj.dano, proj.direcao, true);
        this.audio.somAcerto(true);
        this.criarParticulasImpacto(ini.x + ini.largura / 2, ini.y + 28, '#38bdf8');

        if (ini.hp <= 0) {
          this.heroi.pontos += ini.pontos;
          this.audio.somDerrotaInimigo();
          if (Math.random() < 0.42) {
            this.itens.push(new ItemCura(ini.x, ini.y + ini.altura - 22, this.sortearTipoItem()));
          }
          this.inimigos.splice(ie, 1);
        }
      }
    }

    if (proj.x < -60 || proj.x > this.canvas.width + 60) {
      this.projeteis.splice(pr, 1);
    }
  }

  if (this.inimigos.length === 0 && !this.aguardandoAvanco) {
    this.aguardandoAvanco = true;
    if (this.heroi.hp > 0 && this.ondaAtual % 5 === 0) {
      this.heroi.hp = this.heroi.hpMax;
      this.audio.somCura();
      this.criarParticulasImpacto(this.heroi.x + 22, this.heroi.y + 30, '#00e88f');
    }
  }

  for (var j = this.itens.length - 1; j >= 0; j--) {
    var item = this.itens[j];
    item.atualizar();
    if (
      this.colisor.colidiu(this.heroi.getHitbox(), item.getHitbox()) &&
      this.colisor.mesmaFaixaProfundidade(this.heroi, item, 24)
    ) {
      if (item.tipo === 'escudo') {
        this.heroi.escudoTimer = 900;
        this.audio.somPowerUp();
        this.criarParticulasImpacto(this.heroi.x + 22, this.heroi.y + 30, '#38bdf8');
      } else if (item.tipo === 'forca') {
        this.heroi.boostAtaqueTimer = 900;
        this.audio.somPowerUp();
        this.criarParticulasImpacto(this.heroi.x + 22, this.heroi.y + 30, '#facc15');
      } else if (item.tipo === 'energetico') {
        this.heroi.velocidadeTimer = 900;
        this.audio.somPowerUp();
        this.criarParticulasImpacto(this.heroi.x + 22, this.heroi.y + 30, '#00e88f');
      } else {
        this.heroi.hp = Math.min(this.heroi.hpMax, this.heroi.hp + item.cura);
        this.audio.somCura();
        this.criarParticulasImpacto(this.heroi.x + 22, this.heroi.y + 30, '#00e88f');
      }
      this.heroi.pontos += 50;
      this.itens.splice(j, 1);
    }
  }

  for (var p = this.particulas.length - 1; p >= 0; p--) {
    var part = this.particulas[p];
    part.x += part.dx;
    part.y += part.dy;
    part.vida--;
    if (part.vida <= 0) {
      this.particulas.splice(p, 1);
    }
  }

  if (this.heroi.hp <= 0) {
    this.estado = 'GAMEOVER';
  }
};

Animacao.prototype.desenhar = function () {
  var ctx = this.context;
  ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

  // 1. Cenário com rolagem horizontal
  this.fundo.desenhar();

  // 2. Ordenação de profundidade (Y-Sorting)
  var entidades = [this.heroi].concat(this.inimigos, this.itens);
  entidades.sort(function (a, b) {
    return (a.y + a.altura) - (b.y + b.altura);
  });

  for (var i = 0; i < entidades.length; i++) {
    entidades[i].desenhar(ctx);
  }

  // 2.5 Projéteis de especial (onda de energia)
  for (var pr = 0; pr < this.projeteis.length; pr++) {
    var proj = this.projeteis[pr];
    ctx.save();
    ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.beginPath();
    ctx.ellipse(proj.x + proj.largura / 2, proj.y + proj.altura / 2, 22, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.ellipse(proj.x + proj.largura / 2, proj.y + proj.altura / 2, 16, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(proj.x + proj.largura / 2 + proj.direcao * 4, proj.y + proj.altura / 2, 9, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 2.6 Projéteis dos inimigos Atiradores
  for (var pe = 0; pe < this.projeteisInimigos.length; pe++) {
    var projE = this.projeteisInimigos[pe];
    ctx.save();
    ctx.fillStyle = 'rgba(249, 115, 22, 0.4)';
    ctx.beginPath();
    ctx.ellipse(projE.x + projE.largura / 2, projE.y + projE.altura / 2, 13, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f97316';
    ctx.fillRect(projE.x + 2, projE.y + 2, projE.largura - 4, projE.altura - 4);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(projE.x + 5, projE.y + 4, projE.largura - 10, projE.altura - 8);
    ctx.restore();
  }

  // 3. Partículas de impacto
  for (var p = 0; p < this.particulas.length; p++) {
    var part = this.particulas[p];
    ctx.fillStyle = part.cor;
    ctx.fillRect(part.x, part.y, 5, 5);
  }

  // 4. Visualização opcional das Hitboxes AABB (Tecla H)
  if (this.colisor.mostrarHitboxes) {
    this.colisor.desenharCaixa(ctx, this.heroi.getHitbox(), '#00e88f', 'HEROI');
    this.colisor.desenharCaixa(ctx, this.heroi.getHitboxAtaque(), '#ef4444', 'GOLPE');

    for (var idx = 0; idx < this.inimigos.length; idx++) {
      var ini = this.inimigos[idx];
      this.colisor.desenharCaixa(ctx, ini.getHitbox(), '#38bdf8', 'INIMIGO');
      this.colisor.desenharCaixa(ctx, ini.getHitboxAtaque(), '#f97316', 'ATAQUE');
    }
  }

  // 5. Interface HUD
  var chefeAtivo = null;
  for (var c = 0; c < this.inimigos.length; c++) {
    if (this.inimigos[c].tipo === 'boss') {
      chefeAtivo = this.inimigos[c];
      break;
    }
  }

  this.painel.desenharHUD(
    this.heroi,
    this.ondaAtual,
    chefeAtivo,
    this.aguardandoAvanco
  );

  if (this.estado !== 'JOGANDO') {
    this.painel.desenharOverlay(this.estado, this.heroi.pontos, this.ondaAtual);
  }
};

Animacao.prototype.ligar = function () {
  var self = this;
  function loop() {
    self.atualizar();
    self.desenhar();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
};
