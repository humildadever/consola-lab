# PIXEL-1 rev A — projeto KiCad de partida

Conteúdo
- `pixel1.kicad_pro` — projeto com 3 classes de pistas (Default 0,2 mm; Potencia 0,4 mm; USB 0,3 mm com par diferencial) e regras mínimas conservadoras (0,1 mm) para fabricantes de 4 camadas.
- `pixel1.kicad_sch` — esquema raiz com 6 folhas hierárquicas: Alimentacao, MCU, Ecra, Audio, Input, Cartucho.
- `*.kicad_sch` — folhas vazias, cada uma com uma nota do que desenhar (segue os módulos do curso).
- `pixel1.kicad_pcb` — placa de 4 camadas, 90 x 56 mm com cantos arredondados, 4 furos M3 e zonas indicadas em User.Drawings (ecrã e cartucho).
- `bom_pixel1.csv`, `pinout_pixel1.csv` — lista de materiais e mapa de pinos.

Como usar
1. Abre `pixel1.kicad_pro` no KiCad 8 ou 9.
2. Desenha cada folha do esquema (módulo "Do esquema à PCB no KiCad" e o passo a passo do curso).
3. Atribui footprints, corre o ERC, atualiza a PCB a partir do esquema e faz o layout.
4. Confirma as regras de DRC com a página de capacidades do fabricante antes de encomendar.

Aviso: estes ficheiros foram gerados por programa e verificados com um leitor de ficheiros KiCad, mas não foram abertos no KiCad. É um esqueleto, não uma placa pronta a fabricar. Se o KiCad se queixar de algum detalhe, ele corrige ao guardar.
