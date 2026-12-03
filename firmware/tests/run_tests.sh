#!/bin/sh
# Corre no PC: compila o nucleo portatil e testa-o.
set -e
cd "$(dirname "$0")/.."
python3 tools/make_cart.py roms/digitos.ch8 "Digitos" /tmp/digitos.pxl
gcc -std=c11 -Wall -Wextra -Isrc tests/test_core.c src/chip8.c src/cart.c -o /tmp/test_core
/tmp/test_core /tmp/digitos.pxl
