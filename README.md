# Streets of Code — Beat 'em Up 2D

Projeto completo em **HTML5 Canvas, CSS3 e JavaScript** 

Desenvolvido para o projeto de extensão **Gamedev Web**

## Estrutura de Pastas

```text
streets-of-code/
├── index.html                      # Página principal com <canvas> e HUD
├── style.css                       # Estilização arcade
├── README.md                       # Instruções de uso
├── img/
│   ├── spritesheet.png             # Spritesheet recortado e transparente (7x8 células de 136x104 px)
│   └── spritesheet-referencia.png  # Folha de referência completa
├── snd/
│   └── LEIA-ME.txt                 # Pasta para músicas/efeitos exportados do REAPER
└── js/
    ├── spritesheet.js              # Recorte (clipping) com drawImage() de 9 parâmetros
    ├── audio.js                    # Web Audio API + suporte a faixas do REAPER
    ├── teclado.js                  # Eventos keydown/keyup e disparos únicos
    ├── colisor.js                  # Colisões retangulares AABB e profundidade 2.5D
    ├── fundo.js                    # Cenário com rolagem horizontal contínua
    ├── item.js                     # Itens coletáveis de cura
    ├── heroi.js                    # Animações de parado, andando, soco, chute, pulo e dano
    ├── inimigo.js                  # Animações de Punk, Brawler e Chefe Titan
    ├── painel.js                   # HUD, barras de vida, ondas e Game Over
    ├── animacao.js                 # Game Loop (requestAnimationFrame) e Y-Sorting
    └── main.js                     # Inicialização e integração dos módulos
```
