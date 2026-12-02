// ============================================================================
// INTERFACE HUD E TELAS DE ESTADO (Aula 9 - painel.js)
// ============================================================================

function Painel(context) {
  this.context = context;
}

Painel.prototype.desenharHUD = function (heroi, ondaAtual, chefeAtivo, podeAvancar) {
  var ctx = this.context;

  // Painel do Jogador (canto superior esquerdo)
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.fillRect(14, 12, 286, 74);
  ctx.strokeStyle = '#00e88f';
  ctx.lineWidth = 2;
  ctx.strokeRect(14, 12, 286, 74);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('JOGADOR 1  |  PONTUAÇÃO: ' + heroi.pontos, 24, 30);

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(24, 38, 262, 16);

  var pctHp = heroi.hp / heroi.hpMax;
  ctx.fillStyle = pctHp > 0.5 ? '#00e88f' : pctHp > 0.25 ? '#facc15' : '#ef4444';
  ctx.fillRect(24, 38, 262 * pctHp, 16);

  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1;
  ctx.strokeRect(24, 38, 262, 16);

  ctx.fillStyle = '#090d16';
  ctx.font = 'bold 11px monospace';
  ctx.fillText('HP ' + heroi.hp + '/' + heroi.hpMax, 32, 50);

  // Barra de Especial
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(24, 59, 262, 14);

  var pctEsp = heroi.especial / heroi.especialMax;
  var espPronto = heroi.especial >= heroi.especialMax;
  ctx.fillStyle = espPronto && Math.floor(Date.now() / 220) % 2 === 0 ? '#facc15' : '#38bdf8';
  ctx.fillRect(24, 59, 262 * pctEsp, 14);

  ctx.strokeStyle = espPronto ? '#facc15' : '#64748b';
  ctx.lineWidth = 1;
  ctx.strokeRect(24, 59, 262, 14);

  ctx.fillStyle = espPronto ? '#090d16' : '#f8fafc';
  ctx.font = 'bold 10px monospace';
  ctx.fillText(
    espPronto ? 'ESPECIAL PRONTO! [C / L]' : 'ESPECIAL ' + heroi.especial + '/' + heroi.especialMax,
    32,
    70
  );

  // Indicadores de Power-Ups ativos
  var badgeY = 94;
  if (heroi.escudoTimer > 0) {
    ctx.fillStyle = 'rgba(2, 132, 199, 0.9)';
    ctx.fillRect(14, badgeY, 126, 20);
    ctx.strokeStyle = '#67e8f9';
    ctx.strokeRect(14, badgeY, 126, 20);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 11px monospace';
    ctx.fillText('ESCUDO ' + Math.ceil(heroi.escudoTimer / 60) + 's', 22, badgeY + 14);
    badgeY += 24;
  }
  if (heroi.boostAtaqueTimer > 0) {
    ctx.fillStyle = 'rgba(220, 38, 38, 0.9)';
    ctx.fillRect(14, badgeY, 136, 20);
    ctx.strokeStyle = '#facc15';
    ctx.strokeRect(14, badgeY, 136, 20);
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 11px monospace';
    ctx.fillText('FORÇA 2x ' + Math.ceil(heroi.boostAtaqueTimer / 60) + 's', 22, badgeY + 14);
    badgeY += 24;
  }
  if (heroi.velocidadeTimer > 0) {
    ctx.fillStyle = 'rgba(6, 182, 212, 0.9)';
    ctx.fillRect(14, badgeY, 146, 20);
    ctx.strokeStyle = '#00e88f';
    ctx.strokeRect(14, badgeY, 146, 20);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 11px monospace';
    ctx.fillText('VELOCIDADE ' + Math.ceil(heroi.velocidadeTimer / 60) + 's', 22, badgeY + 14);
    badgeY += 24;
  }

  // Indicador de Onda (canto superior direito)
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.fillRect(626, 12, 160, 36);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;
  ctx.strokeRect(626, 12, 160, 36);

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('ONDA ' + ondaAtual + (ondaAtual % 5 === 0 ? ' (CHEFE)' : ''), 706, 35);
  ctx.textAlign = 'left';

  if (heroi.comboAtual >= 2) {
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(heroi.comboAtual + ' HITS!', 314, 36);
  }

  if (podeAvancar && Math.floor(Date.now() / 300) % 2 === 0) {
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 24px monospace';
    ctx.fillText('AVANCE  >>>', 605, 85);
  }

  if (chefeAtivo && chefeAtivo.hp > 0) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.fillRect(220, 404, 360, 34);
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 2;
    ctx.strokeRect(220, 404, 360, 34);

    ctx.fillStyle = '#e9d5ff';
    ctx.font = 'bold 11px monospace';
    ctx.fillText(chefeAtivo.nome, 230, 417);

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(230, 422, 340, 10);
    ctx.fillStyle = '#a855f7';
    ctx.fillRect(230, 422, 340 * (chefeAtivo.hp / chefeAtivo.hpMax), 10);
  }
};

Painel.prototype.desenharOverlay = function (estado, pontuacao, ondaAtual) {
  var ctx = this.context;

  ctx.fillStyle = 'rgba(6, 9, 19, 0.72)';
  ctx.fillRect(0, 0, 800, 450);

  ctx.textAlign = 'center';

  if (estado === 'INICIO') {
    ctx.fillStyle = '#00e88f';
    ctx.font = 'bold 42px monospace';
    ctx.fillText('STREETS OF CODE', 400, 175);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '16px monospace';
    ctx.fillText('Projeto Prático — Extensão GameDev Web', 400, 210);

    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('Pressione ENTER ou ESPAÇO para Jogar', 400, 275);
  } else if (estado === 'PAUSADO') {
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 38px monospace';
    ctx.fillText('JOGO PAUSADO', 400, 215);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '15px monospace';
    ctx.fillText('Pressione P para continuar', 400, 250);
  } else if (estado === 'GAMEOVER') {
    ctx.fillStyle = '#ef4444';
    ctx.font = 'bold 46px monospace';
    ctx.fillText('GAME OVER', 400, 165);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '18px monospace';
    ctx.fillText('Pontuação Final: ' + pontuacao + '  |  Onda: ' + ondaAtual, 400, 210);

    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('Pressione R ou ENTER para reiniciar', 400, 260);
  }

  ctx.textAlign = 'left';
};
