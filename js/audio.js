// ============================================================================
// MÓDULO DE ÁUDIO (Aula 10 - REAPER + Web Audio API)
// Sintetiza efeitos retrô automaticamente e já deixa preparado o carregamento
// de arquivos .mp3/.wav exportados do REAPER na pasta snd/.
// ============================================================================

function SistemaAudio() {
  this.ativo = true;
  this.ctx = null;

  this.trilha = new Audio('snd/trilha-sonora.mp3');
  this.trilha.loop = true;
  this.trilha.volume = 0.85;
}

SistemaAudio.prototype.tocarTrilha = function () {
  if (!this.ativo || !this.trilha) return;
  if (this.trilha.paused) {
    var promessa = this.trilha.play();
    if (promessa && typeof promessa.catch === 'function') {
      promessa.catch(function () {});
    }
  }
};

SistemaAudio.prototype.pausarTrilha = function () {
  if (this.trilha && !this.trilha.paused) {
    this.trilha.pause();
  }
};

SistemaAudio.prototype.iniciarContexto = function () {
  if (!this.ctx) {
    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) {
      this.ctx = new AudioCtx();
    }
  }
  if (this.ctx && this.ctx.state === 'suspended') {
    this.ctx.resume();
  }
  this.tocarTrilha();
};

SistemaAudio.prototype.alternarSom = function () {
  this.ativo = !this.ativo;
  if (this.ativo) {
    this.tocarTrilha();
  } else {
    this.pausarTrilha();
  }
  return this.ativo;
};

SistemaAudio.prototype.tocarTom = function (freqInicial, freqFinal, duracao, tipo, volume) {
  if (!this.ativo) return;
  this.iniciarContexto();
  if (!this.ctx) return;

  var agora = this.ctx.currentTime;
  var osc = this.ctx.createOscillator();
  var gain = this.ctx.createGain();

  osc.type = tipo || 'square';
  osc.frequency.setValueAtTime(freqInicial, agora);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqFinal), agora + duracao);

  var ganhoFinal = Math.min(0.65, (volume || 0.12) * 2.5);
  gain.gain.setValueAtTime(ganhoFinal, agora);
  gain.gain.exponentialRampToValueAtTime(0.001, agora + duracao);

  osc.connect(gain);
  gain.connect(this.ctx.destination);

  osc.start(agora);
  osc.stop(agora + duracao);
};

SistemaAudio.prototype.somGolpeAr = function () {
  this.tocarTom(320, 110, 0.08, 'triangle', 0.1);
};

SistemaAudio.prototype.somAcerto = function (comboFinal) {
  if (comboFinal) {
    this.tocarTom(220, 55, 0.22, 'sawtooth', 0.2);
  } else {
    this.tocarTom(180, 65, 0.12, 'square', 0.15);
  }
};

SistemaAudio.prototype.somPulo = function () {
  this.tocarTom(160, 420, 0.14, 'sine', 0.1);
};

SistemaAudio.prototype.somDano = function () {
  this.tocarTom(140, 45, 0.2, 'sawtooth', 0.18);
};

SistemaAudio.prototype.somCura = function () {
  this.tocarTom(440, 880, 0.18, 'triangle', 0.14);
};

SistemaAudio.prototype.somDerrotaInimigo = function () {
  this.tocarTom(260, 48, 0.32, 'sawtooth', 0.18);
};

SistemaAudio.prototype.somPowerUp = function () {
  this.tocarTom(330, 660, 0.14, 'triangle', 0.14);
  this.tocarTom(520, 990, 0.18, 'sine', 0.12);
};

SistemaAudio.prototype.somEscudoBloqueio = function () {
  this.tocarTom(600, 300, 0.12, 'sine', 0.14);
};

SistemaAudio.prototype.somEspecial = function () {
  this.tocarTom(180, 720, 0.22, 'sawtooth', 0.18);
  this.tocarTom(520, 220, 0.26, 'triangle', 0.15);
};
