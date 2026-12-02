// ============================================================================
// PONTO DE ENTRADA E INTEGRAÇÃO DO PROJETO (Aula 9 - jogo-definitivo.html)
// ============================================================================

window.onload = function () {
  var canvas = document.getElementById('canvas_jogo');

  // Carrega o spritesheet transparente e inicializa o recortador (Aula 7)
  var imgSpritesheet = new Image();
  imgSpritesheet.src = 'img/spritesheet.png';
  var spritesheet = new Spritesheet(imgSpritesheet, 8, 7);

  var audio = new SistemaAudio();
  var teclado = new Teclado(document);
  var colisor = new Colisor();
  var jogo = new Animacao(canvas, teclado, colisor, audio, spritesheet);

  var btnSom = document.getElementById('btnSom');
  var btnReiniciar = document.getElementById('btnReiniciar');

  function alternarSom() {
    var ligado = audio.alternarSom();
    btnSom.textContent = 'Som: ' + (ligado ? 'ON' : 'OFF');
  }

  function reiniciarJogo() {
    audio.iniciarContexto();
    jogo.resetar();
    jogo.estado = 'JOGANDO';
  }

  function acaoAtaqueOuIniciar() {
    audio.iniciarContexto();
    if (jogo.estado === 'INICIO') {
      jogo.estado = 'JOGANDO';
    } else if (jogo.estado === 'JOGANDO') {
      jogo.heroi.atacar();
    }
  }

  teclado.disparou('z', acaoAtaqueOuIniciar);
  teclado.disparou('j', acaoAtaqueOuIniciar);
  teclado.disparou('Space', acaoAtaqueOuIniciar);

  teclado.disparou('Enter', function () {
    audio.iniciarContexto();
    if (jogo.estado === 'INICIO') {
      jogo.estado = 'JOGANDO';
    } else if (jogo.estado === 'GAMEOVER') {
      reiniciarJogo();
    }
  });

  teclado.disparou('x', function () {
    if (jogo.estado === 'JOGANDO') jogo.heroi.pular();
  });
  teclado.disparou('k', function () {
    if (jogo.estado === 'JOGANDO') jogo.heroi.pular();
  });

  teclado.disparou('c', function () {
    if (jogo.estado === 'JOGANDO') jogo.dispararEspecial();
  });
  teclado.disparou('l', function () {
    if (jogo.estado === 'JOGANDO') jogo.dispararEspecial();
  });

  teclado.disparou('m', alternarSom);
  teclado.disparou('r', reiniciarJogo);

  teclado.disparou('p', function () {
    if (jogo.estado === 'JOGANDO') {
      jogo.estado = 'PAUSADO';
      audio.pausarTrilha();
    } else if (jogo.estado === 'PAUSADO') {
      jogo.estado = 'JOGANDO';
      audio.tocarTrilha();
    }
  });

  btnSom.addEventListener('click', alternarSom);
  btnReiniciar.addEventListener('click', reiniciarJogo);

  // Inicia o loop principal (requestAnimationFrame)
  jogo.ligar();
};
