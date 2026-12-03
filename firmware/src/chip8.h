/* Núcleo CHIP-8 portátil (sem dependências de hardware). */
#ifndef CHIP8_H
#define CHIP8_H
#include <stdint.h>
#include <stddef.h>

#define C8_W 64
#define C8_H 32

typedef struct {
    uint8_t  mem[4096];
    uint8_t  V[16];
    uint16_t I, pc;
    uint16_t stack[16];
    uint8_t  sp;
    uint8_t  delay, sound;
    uint8_t  fb[C8_W * C8_H];   /* 1 byte por pixel: 0 ou 1 */
    uint16_t keys;              /* bit n = tecla n premida */
    uint32_t rng;               /* gerador pseudo-aleatório simples */
    uint8_t  waiting_key;       /* 0xFF = não espera */
    uint8_t  draw_flag;
} chip8_t;

void c8_reset(chip8_t *c);
int  c8_load(chip8_t *c, const uint8_t *rom, size_t len);   /* 0 = ok */
void c8_step(chip8_t *c);          /* executa 1 instrução */
void c8_tick60(chip8_t *c);        /* chamar 60x por segundo: temporizadores */
#endif
