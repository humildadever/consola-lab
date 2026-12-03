/* Máquina "PIXEL-6502": um computador minúsculo à volta do núcleo 6502.
 *   $0000-$01FF  página zero e pilha          $0600  o programa é carregado aqui e começa aqui
 *   $0200-$05FF  ecrã 32x32: 1 byte por pixel, os 4 bits baixos escolhem 1 de 16 cores
 *   $00FD  contador de frames (+1 a 60 Hz)    $00FE  número aleatório (muda a cada instrução)
 *   $00FF  tecla premida: 0 nada, 1 cima, 2 baixo, 3 esquerda, 4 direita, 5 A, 6 B, 7 START, 8 SELECT
 * A ideia do ecrã de 32x32 e dos endereços $FE/$FF é inspirada no simulador "easy6502" de Nick Morgan. */
#ifndef PIX6502_H
#define PIX6502_H
#include "m6502.h"

#define PIX_W 32
#define PIX_H 32
#define PIX_FB 0x0200
#define PIX_LOAD 0x0600
#define PIX_FRAME_ADDR 0xFD
#define PIX_RANDOM_ADDR 0xFE
#define PIX_KEY_ADDR 0xFF

int  pix_load(m6502_t *c, const uint8_t *prog, size_t len);   /* 0 = ok */
int  pix_frame(m6502_t *c, uint8_t key, int instructions);    /* 1 = continua, 0 = o programa parou (BRK) */
static inline const uint8_t *pix_fb(const m6502_t *c) { return &c->mem[PIX_FB]; }
#endif
