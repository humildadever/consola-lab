#include "pix6502.h"
#include <string.h>

static uint32_t rng = 0x2545F491u;

int pix_load(m6502_t *c, const uint8_t *prog, size_t len) {
    if (len > 0x10000 - PIX_LOAD - 6) return -1;
    memset(c, 0, sizeof *c);
    memcpy(&c->mem[PIX_LOAD], prog, len);
    c->mem[0xFFFC] = PIX_LOAD & 0xFF; c->mem[0xFFFD] = PIX_LOAD >> 8;
    m6502_reset(c);
    return 0;
}

int pix_frame(m6502_t *c, uint8_t key, int instructions) {
    c->mem[PIX_FRAME_ADDR]++;
    c->mem[PIX_KEY_ADDR] = key;
    for (int i = 0; i < instructions; i++) {
        if (c->mem[c->pc] == 0x00) return 0;           /* BRK = parar */
        rng ^= rng << 13; rng ^= rng >> 17; rng ^= rng << 5;
        c->mem[PIX_RANDOM_ADDR] = (uint8_t)rng;
        m6502_step(c);
    }
    return 1;
}
