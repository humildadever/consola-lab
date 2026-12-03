#!/bin/sh
# Corre no PC: compila o nucleo portatil e testa-o.
set -e
cd "$(dirname "$0")/.."
python3 tools/make_cart.py roms/digitos.ch8 "Digitos" /tmp/digitos.pxl
gcc -std=c11 -Wall -Wextra -Isrc tests/test_core.c src/chip8.c src/cart.c -o /tmp/test_core
/tmp/test_core /tmp/digitos.pxl
for g in pong apanha cobra; do python3 tools/make_cart.py roms/$g.ch8 "$g" /tmp/$g.pxl; done
gcc -std=c11 -Wall -Wextra -Isrc tests/test_games.c src/chip8.c -o /tmp/test_games
/tmp/test_games
for g in quica pintor; do python3 tools/asm6502.py roms6502/$g.s roms6502/$g.bin; python3 tools/make_cart.py roms6502/$g.bin "$g" /tmp/$g.pxl --core6502; done
gcc -std=c11 -Wall -Wextra -Isrc tests/test_6502.c src/m6502.c src/pix6502.c -o /tmp/test_6502
/tmp/test_6502 ${C6502_FUNCTIONAL:+"$C6502_FUNCTIONAL"}
