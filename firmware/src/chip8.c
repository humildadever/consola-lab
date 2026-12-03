#include "chip8.h"
#include <string.h>

static const uint8_t FONT[80] = {
    0xF0,0x90,0x90,0x90,0xF0, 0x20,0x60,0x20,0x20,0x70, 0xF0,0x10,0xF0,0x80,0xF0, 0xF0,0x10,0xF0,0x10,0xF0,
    0x90,0x90,0xF0,0x10,0x10, 0xF0,0x80,0xF0,0x10,0xF0, 0xF0,0x80,0xF0,0x90,0xF0, 0xF0,0x10,0x20,0x40,0x40,
    0xF0,0x90,0xF0,0x90,0xF0, 0xF0,0x90,0xF0,0x10,0xF0, 0xF0,0x90,0xF0,0x90,0x90, 0xE0,0x90,0xE0,0x90,0xE0,
    0xF0,0x80,0x80,0x80,0xF0, 0xE0,0x90,0x90,0x90,0xE0, 0xF0,0x80,0xF0,0x80,0xF0, 0xF0,0x80,0xF0,0x80,0x80
};

void c8_reset(chip8_t *c) {
    memset(c, 0, sizeof *c);
    memcpy(c->mem, FONT, sizeof FONT);       /* fonte em 0x000 */
    c->pc = 0x200;
    c->rng = 0x1234ABCDu;
    c->waiting_key = 0xFF;
}

int c8_load(chip8_t *c, const uint8_t *rom, size_t len) {
    if (len > 4096 - 0x200) return -1;
    memcpy(&c->mem[0x200], rom, len);
    return 0;
}

static uint8_t rnd(chip8_t *c) {            /* xorshift32 */
    uint32_t x = c->rng; x ^= x << 13; x ^= x >> 17; x ^= x << 5; c->rng = x; return (uint8_t)x;
}

void c8_tick60(chip8_t *c) {
    if (c->delay) c->delay--;
    if (c->sound) c->sound--;
}

void c8_step(chip8_t *c) {
    if (c->waiting_key != 0xFF) {            /* FX0A: espera tecla */
        for (uint8_t k = 0; k < 16; k++)
            if (c->keys & (1u << k)) { c->V[c->waiting_key] = k; c->waiting_key = 0xFF; break; }
        return;
    }
    uint16_t op = (uint16_t)(c->mem[c->pc & 0xFFF] << 8 | c->mem[(c->pc + 1) & 0xFFF]);
    c->pc = (c->pc + 2) & 0xFFF;
    uint8_t x = (op >> 8) & 0xF, y = (op >> 4) & 0xF, n = op & 0xF, kk = op & 0xFF;
    uint16_t nnn = op & 0x0FFF;
    switch (op >> 12) {
    case 0x0:
        if (op == 0x00E0) { memset(c->fb, 0, sizeof c->fb); c->draw_flag = 1; }
        else if (op == 0x00EE) { if (c->sp) c->pc = c->stack[--c->sp]; }
        break;
    case 0x1: c->pc = nnn; break;
    case 0x2: if (c->sp < 16) { c->stack[c->sp++] = c->pc; c->pc = nnn; } break;
    case 0x3: if (c->V[x] == kk) c->pc += 2; break;
    case 0x4: if (c->V[x] != kk) c->pc += 2; break;
    case 0x5: if (n == 0 && c->V[x] == c->V[y]) c->pc += 2; break;
    case 0x6: c->V[x] = kk; break;
    case 0x7: c->V[x] += kk; break;
    case 0x8: {
        uint8_t a = c->V[x], b = c->V[y]; uint16_t t;
        switch (n) {
        case 0: c->V[x] = b; break;
        case 1: c->V[x] |= b; break;
        case 2: c->V[x] &= b; break;
        case 3: c->V[x] ^= b; break;
        case 4: t = a + b; c->V[x] = (uint8_t)t; c->V[0xF] = t > 255; break;
        case 5: c->V[x] = a - b; c->V[0xF] = a >= b; break;
        case 6: c->V[x] = a >> 1; c->V[0xF] = a & 1; break;
        case 7: c->V[x] = b - a; c->V[0xF] = b >= a; break;
        case 0xE: c->V[x] = a << 1; c->V[0xF] = a >> 7; break;
        }
        break; }
    case 0x9: if (n == 0 && c->V[x] != c->V[y]) c->pc += 2; break;
    case 0xA: c->I = nnn; break;
    case 0xB: c->pc = (nnn + c->V[0]) & 0xFFF; break;
    case 0xC: c->V[x] = rnd(c) & kk; break;
    case 0xD: {
        uint8_t px = c->V[x] % C8_W, py = c->V[y] % C8_H; c->V[0xF] = 0;
        for (uint8_t r = 0; r < n; r++) {
            uint8_t bits = c->mem[(c->I + r) & 0xFFF];
            for (uint8_t b = 0; b < 8; b++) {
                if (!(bits & (0x80 >> b))) continue;
                uint8_t cx = (px + b) % C8_W, cy = (py + r) % C8_H;
                uint8_t *p = &c->fb[cy * C8_W + cx];
                if (*p) c->V[0xF] = 1;
                *p ^= 1;
            }
        }
        c->draw_flag = 1; break; }
    case 0xE:
        if (kk == 0x9E && (c->keys & (1u << (c->V[x] & 0xF)))) c->pc += 2;
        else if (kk == 0xA1 && !(c->keys & (1u << (c->V[x] & 0xF)))) c->pc += 2;
        break;
    case 0xF:
        switch (kk) {
        case 0x07: c->V[x] = c->delay; break;
        case 0x0A: c->waiting_key = x; break;
        case 0x15: c->delay = c->V[x]; break;
        case 0x18: c->sound = c->V[x]; break;
        case 0x1E: c->I = (c->I + c->V[x]) & 0xFFF; break;
        case 0x29: c->I = (c->V[x] & 0xF) * 5; break;
        case 0x33: c->mem[c->I & 0xFFF] = c->V[x] / 100; c->mem[(c->I + 1) & 0xFFF] = (c->V[x] / 10) % 10; c->mem[(c->I + 2) & 0xFFF] = c->V[x] % 10; break;
        case 0x55: for (uint8_t i = 0; i <= x; i++) c->mem[(c->I + i) & 0xFFF] = c->V[i]; break;
        case 0x65: for (uint8_t i = 0; i <= x; i++) c->V[i] = c->mem[(c->I + i) & 0xFFF]; break;
        }
        break;
    }
}
