// ============================================================================
// GERENCIADOR DE TECLADO (Aula 5 e Aula 9 - teclado.js)
// Controla teclas pressionadas continuamente (movimento) e disparos únicos
// (ataque, pulo, atalhos).
// ============================================================================

var SETA_ESQUERDA = 'ArrowLeft';
var SETA_DIREITA = 'ArrowRight';
var SETA_CIMA = 'ArrowUp';
var SETA_BAIXO = 'ArrowDown';

function Teclado(elemento) {
  this.elemento = elemento || document;
  this.pressionadas = {};
  this.disparadas = {};
  this.funcoesDisparo = {};

  var self = this;

  this.elemento.addEventListener('keydown', function (evento) {
    var tecla = evento.key;

    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].indexOf(tecla) !== -1) {
      evento.preventDefault();
    }

    var codigoNormalizado = self.normalizar(tecla);
    self.pressionadas[codigoNormalizado] = true;

    if (self.funcoesDisparo[codigoNormalizado] && !self.disparadas[codigoNormalizado]) {
      self.disparadas[codigoNormalizado] = true;
      self.funcoesDisparo[codigoNormalizado]();
    }
  });

  this.elemento.addEventListener('keyup', function (evento) {
    var codigoNormalizado = self.normalizar(evento.key);
    self.pressionadas[codigoNormalizado] = false;
    self.disparadas[codigoNormalizado] = false;
  });
}

Teclado.prototype.normalizar = function (tecla) {
  if (tecla === ' ') return 'Space';
  if (tecla.length === 1) return tecla.toLowerCase();
  return tecla;
};

Teclado.prototype.pressionada = function (tecla) {
  return !!this.pressionadas[this.normalizar(tecla)];
};

Teclado.prototype.disparou = function (tecla, callback) {
  this.funcoesDisparo[this.normalizar(tecla)] = callback;
};
