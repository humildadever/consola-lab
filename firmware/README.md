# PIXEL-1 — firmware base (Consola Lab)

Núcleo portátil (testado no PC) + camada de hardware para o RP2040 (compila no CI com o Pico SDK 2.1.1; não testada em hardware real).

## Estrutura
- `src/chip8.c/.h` — interpretador CHIP-8 completo, sem dependências de hardware.
- `src/cart.c/.h` — cabeçalho de cartucho de 64 bytes ("PXL1") e validação com CRC32.
- `src/hal_pico.c` — ST7789 por SPI0, botões, áudio PWM, leitura da flash do cartucho por SPI1.
- `src/main.c` — arranque, valida cartucho, game loop a 60 FPS.
- `tools/make_cart.py` — cria o ficheiro de cartucho a partir de uma ROM.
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

## Avisos
- A camada `hal_pico.c` e o CMake foram escritos de acordo com a documentação do SDK mas nunca foram compilados nem corridos numa placa por quem os gerou. Espera ajustar pequenos detalhes (orientação do ecrã, inversão de cores, velocidade do SPI).
- O pinout vem do quadro "Pinout do RP2040" do curso (`src/board.h`).
