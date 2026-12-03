/* PIXEL-1: arranque -> valida cartucho -> corre o jogo (CHIP-8 ou 6502) a 60 FPS. */
#include <stdio.h>
#include "pico/stdlib.h"
#include "hal_pico.h"
#include "chip8.h"
#include "m6502.h"
#include "pix6502.h"
#include "cart.h"

/* Jogo embutido (roms/digitos.ch8): usado quando não há cartucho válido. */
static const uint8_t BUILTIN_ROM[] = { 0x60,0x00,0x61,0x0A,0x62,0x00,0xF2,0x29,0xD0,0x15,0x70,0x06,0x72,0x01,0x32,0x08,0x12,0x06,0x12,0x12 };

/* Botões da consola -> teclas CHIP-8. UP=2, DOWN=8, LEFT=4, RIGHT=6, A=5, B=0, START=1, SELECT=3
 * (o teclado hexadecimal do CHIP-8, como no teclado do emulador do curso). */
static const uint8_t KEYMAP[8] = { 0x2, 0x8, 0x4, 0x6, 0x5, 0x0, 0x1, 0x3 };

#define CYCLES_PER_FRAME 15        /* CHIP-8: ~900 instruções/s */
#define INSTR_PER_FRAME_6502 4000  /* 6502: ~240 000 instruções/s */

static chip8_t c8;
static m6502_t cpu;
static uint8_t img[4096 + CART_HDR_SIZE];

static void run_chip8(absolute_time_t next) {
    while (true) {
        uint16_t b = buttons_read(), keys = 0;
        for (int i = 0; i < 8; i++) if (b & (1u << i)) keys |= 1u << KEYMAP[i];
        c8.keys = keys;
        for (int i = 0; i < CYCLES_PER_FRAME; i++) c8_step(&c8);
        c8_tick60(&c8);
        audio_beep(c8.sound > 0);
        if (c8.draw_flag) { lcd_present_chip8(c8.fb); c8.draw_flag = 0; }
        next = delayed_by_us(next, 16667);          /* 60 FPS sem acumular erro */
        sleep_until(next);
    }
}

static void run_6502(absolute_time_t next) {
    while (true) {
        uint16_t b = buttons_read();
        uint8_t key = 0;
        for (int i = 0; i < 8; i++) if (b & (1u << i)) { key = (uint8_t)(i + 1); break; }   /* 1 cima ... 8 select */
        pix_frame(&cpu, key, INSTR_PER_FRAME_6502);
        lcd_present_pix32(pix_fb(&cpu));
        next = delayed_by_us(next, 16667);
        sleep_until(next);
    }
}

int main(void) {
    hal_init();
    c8_reset(&c8);

    int loaded = 0, core = CART_CORE_CHIP8;
    if (cart_present()) {
        size_t n = cart_read_image(img, sizeof img);
        cart_header_t h;
        cart_status_t s = n ? cart_validate(img, n, &h) : CART_BAD_RANGE;
        printf("cartucho: %s\n", cart_status_str(s));
        if (s == CART_OK) {
            const uint8_t *rom = img + h.entry_offset; size_t len = h.size - h.entry_offset;
            if (h.core == CART_CORE_6502) { if (pix_load(&cpu, rom, len) == 0) { core = CART_CORE_6502; loaded = 1; } }
            else if (c8_load(&c8, rom, len) == 0) loaded = 1;
            if (loaded) printf("jogo: %.32s (núcleo %s)\n", h.title, core == CART_CORE_6502 ? "6502" : "CHIP-8");
        }
    }
    if (!loaded) { puts("sem cartucho valido: jogo embutido"); c8_load(&c8, BUILTIN_ROM, sizeof BUILTIN_ROM); }

    absolute_time_t next = get_absolute_time();
    if (core == CART_CORE_6502) run_6502(next); else run_chip8(next);
}
