/* PIXEL-1: arranque -> valida cartucho -> corre o jogo CHIP-8 a 60 FPS. */
#include <stdio.h>
#include "pico/stdlib.h"
#include "hal_pico.h"
#include "chip8.h"
#include "cart.h"

/* Jogo embutido (roms/digitos.ch8): usado quando não há cartucho válido. */
static const uint8_t BUILTIN_ROM[] = { 0x60,0x00,0x61,0x0A,0x62,0x00,0xF2,0x29,0xD0,0x15,0x70,0x06,0x72,0x01,0x32,0x08,0x12,0x06,0x12,0x12 };

/* Botões da consola -> teclas CHIP-8 (muda à vontade por jogo). */
static const uint8_t KEYMAP[8] = { 0x5, 0x8, 0x7, 0x9, 0x6, 0x4, 0x1, 0x2 };

#define CYCLES_PER_FRAME 10        /* ~600 instruções/s, velocidade típica de CHIP-8 */

int main(void) {
    hal_init();
    static chip8_t c;
    static uint8_t img[4096 + CART_HDR_SIZE];
    c8_reset(&c);

    int loaded = 0;
    if (cart_present()) {
        size_t n = cart_read_image(img, sizeof img);
        cart_header_t h;
        cart_status_t s = n ? cart_validate(img, n, &h) : CART_BAD_RANGE;
        printf("cartucho: %s\n", cart_status_str(s));
        if (s == CART_OK && c8_load(&c, img + h.entry_offset, h.size - h.entry_offset) == 0) { printf("jogo: %.32s\n", h.title); loaded = 1; }
    }
    if (!loaded) { puts("sem cartucho valido: jogo embutido"); c8_load(&c, BUILTIN_ROM, sizeof BUILTIN_ROM); }

    absolute_time_t next = get_absolute_time();
    while (true) {
        uint16_t b = buttons_read(), keys = 0;
        for (int i = 0; i < 8; i++) if (b & (1u << i)) keys |= 1u << KEYMAP[i];
        c.keys = keys;
        for (int i = 0; i < CYCLES_PER_FRAME; i++) c8_step(&c);
        c8_tick60(&c);
        audio_beep(c.sound > 0);
        if (c.draw_flag) { lcd_present_chip8(c.fb); c.draw_flag = 0; }
        next = delayed_by_us(next, 16667);          /* 60 FPS sem acumular erro */
        sleep_until(next);
    }
}
