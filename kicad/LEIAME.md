# PIXEL-1 rev A — projeto KiCad

Conteúdo
- `pixel1.kicad_sch` — esquema raiz com 6 folhas hierárquicas: Alimentacao, MCU, Ecra, Audio, Input, Cartucho (76 componentes, 72 redes, ligadas por etiquetas globais).
- `*.kicad_sch` — as 6 folhas desenhadas: RP2040 com circuito mínimo (flash QSPI, cristal 12 MHz, reguladores internos, SWD), USB-C com proteção, carregador MCP73831, LDO AP2112K-3.3, caminho de energia bateria/USB, ecrã, amplificador PAM8302A, 8 botões, vibração e ranhura de cartucho.
- `pixel1.kicad_pcb` — placa de 4 camadas, 90 x 56 mm, 4 furos M3. As 76 pegadas estão carregadas e com as redes atribuídas (linhas de ratsnest), mas estão apenas arrumadas numa grelha à direita da placa. O posicionamento e o encaminhamento das pistas estão por fazer.
- `bom_pixel1.csv` — lista de materiais gerada a partir do esquema (agrupada por valor e pegada, sem preços nem referências de fabricante).
- `pinout_pixel1.csv` — mapa de pinos do RP2040.

Verificações feitas
- ERC com o kicad-cli do KiCad 9.0.8: 0 violações, com as bibliotecas oficiais.
- Lista de ligações (netlist) exportada e conferida: todas as redes do mapa de pinos existem e cada pino do esquema tem o pad correspondente na pegada.
- DRC da placa: tem de ser refeito depois de posicionares as peças. Com as peças arrumadas em grelha, ele ainda indica as ligações por fazer.

O que não está feito
- Não foi aberto na interface gráfica do KiCad; só foi usada a linha de comandos.
- A PCB não está posicionada nem encaminhada: falta o layout, o plano de massa, o par USB e a verificação do fabricante.
- A ranhura do cartucho é um conector de 10 pinos de 2,54 mm de substituição; o conector final tem de ser escolhido.
- A polaridade e a corrente da retroiluminação do ecrã dependem do módulo escolhido: confirma na folha de características.
- Nada disto foi testado em hardware real.

Como usar
1. Abre `pixel1.kicad_pro` no KiCad 9 (ou 8).
2. Corre o ERC e confirma os valores com as folhas de características.
3. No editor de PCB, posiciona as peças dentro do contorno e encaminha as pistas.
4. Corre o DRC com as regras do fabricante antes de encomendar.
