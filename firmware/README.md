# PIXEL-1 — firmware base (Consola Lab)

Núcleo portátil (testado no PC) + camada de hardware para o RP2040 (compila no CI com o Pico SDK 2.1.1; não testada em hardware real).

## Estrutura
- `src/chip8.c/.h` — interpretador CHIP-8 completo, sem dependências de hardware.
- `src/cart.c/.h` — cabeçalho de cartucho de 64 bytes ("PXL1") e validação com CRC32.
- `src/hal_pico.c` — ST7789 por SPI0, botões, áudio PWM, leitura da flash do cartucho por SPI1.
- `src/main.c` — arranque, valida cartucho, game loop a 60 FPS.
- `tools/make_cart.py` — cria o ficheiro de cartucho a partir de uma ROM.
- `tools/c8asm.py` — mini-assemblador CHIP-8: `python3 tools/c8asm.py roms/src/pong.c8s roms/pong.ch8`.
- `roms/` — `digitos.ch8` e três jogos originais escritos para o curso: `pong.ch8` (Pong solo), `apanha.ch8`, `cobra.ch8`; os fontes em texto estão em `roms/src/`.
- `src/m6502.c` — núcleo 6502 (151 opcodes oficiais, modo decimal), e `src/pix6502.c` — a máquina PIXEL-6502 (ecrã 32×32 de 16 cores em `$0200`, `$FD` frames, `$FE` aleatório, `$FF` tecla; programa em `$0600`).
- `tools/asm6502.py` — mini-assemblador 6502; `roms6502/` — os programas `quica.s` e `pintor.s` (originais, escritos para o curso).
- `tests/run_tests.sh` — testes no PC (gcc + python3).

## Testar no PC (sem hardware)
    ./tests/run_tests.sh

## Compilar para a placa (precisa do Pico SDK e do arm-none-eabi-gcc)
    cp $PICO_SDK_PATH/external/pico_sdk_import.cmake .
    mkdir build && cd build && cmake .. && make
    # carrega pixel1.uf2 mantendo BOOTSEL premido ao ligar o USB

## Criar um cartucho
    python3 tools/make_cart.py roms/digitos.ch8 "Digitos" digitos.pxl
Grava `digitos.pxl` na flash W25Q128 do cartucho a partir do endereço 0 (por exemplo com um programador CH341A ou `flashrom`).

## Segundo núcleo: 6502
O cabeçalho do cartucho tem um byte `core`: 0 = CHIP-8, 1 = 6502. Para criar um cartucho 6502:

    python3 tools/asm6502.py roms6502/quica.s quica.bin
    python3 tools/make_cart.py quica.bin "Quica" quica.pxl --core6502

O núcleo 6502 passou o teste funcional de Klaus Dormann (`6502_functional_test.bin`, licença GPL, não incluído aqui): `C6502_FUNCTIONAL=caminho/6502_functional_test.bin ./tests/run_tests.sh`. Não conta ciclos, só instruções, e os opcodes não oficiais comportam-se como NOP de 1 byte. Teclas na máquina PIXEL-6502: 1 cima, 2 baixo, 3 esquerda, 4 direita, 5 A, 6 B, 7 START, 8 SELECT. A camada de ecrã `lcd_present_pix32` nunca foi compilada nem corrida numa placa.

## Botões e teclas
Mapeamento no `main.c` (`KEYMAP`): cima = 2, baixo = 8, esquerda = 4, direita = 6, A = 5, B = 0, START = 1, SELECT = 3. Os jogos de exemplo usam 2, 8, 4 e 6. Velocidade: 15 instruções por frame a 60 FPS.

## Avisos
- A camada `hal_pico.c` e o CMake foram escritos de acordo com a documentação do SDK mas nunca foram compilados nem corridos numa placa por quem os gerou. Espera ajustar pequenos detalhes (orientação do ecrã, inversão de cores, velocidade do SPI).
- O pinout vem do quadro "Pinout do RP2040" do curso (`src/board.h`).
