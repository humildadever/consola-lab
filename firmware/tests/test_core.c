/* Testes no PC (sem hardware): gcc -Isrc tests/test_core.c src/chip8.c src/cart.c -o test_core */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "chip8.h"
#include "cart.h"

static int fails;
#define CHECK(c, msg) do { if (!(c)) { printf("FALHOU: %s\n", msg); fails++; } else printf("ok: %s\n", msg); } while (0)

static void run(chip8_t *c, int n) { while (n--) c8_step(c); }

int main(int argc, char **argv) {
    /* CRC32 do vetor padrão */
    CHECK(cart_crc32((const uint8_t *)"123456789", 9) == 0xCBF43926u, "CRC32 de \"123456789\" = CBF43926");
    CHECK(sizeof(cart_header_t) == 64, "cabecalho com 64 bytes");

    /* Aritmética e flag de carry */
    chip8_t c; c8_reset(&c);
    const uint8_t add[] = { 0x60, 0xFF, 0x61, 0x02, 0x80, 0x14 };      /* V0=255, V1=2, V0+=V1 */
    c8_load(&c, add, sizeof add); run(&c, 3);
    CHECK(c.V[0] == 1 && c.V[0xF] == 1, "ADD com carry: 255+2 = 1, VF=1");

    /* CALL / RET */
    c8_reset(&c);
    const uint8_t call[] = { 0x22, 0x06, 0x60, 0x09, 0x12, 0x04, 0x61, 0x07, 0x00, 0xEE };
    c8_load(&c, call, sizeof call); run(&c, 4);
    CHECK(c.V[1] == 7 && c.V[0] == 9, "CALL e RET voltam ao sitio certo");

    /* ROM de digitos: desenha 0..7 */
    FILE *f = fopen("roms/digitos.ch8", "rb");
    if (f) {
        uint8_t rom[64]; size_t n = fread(rom, 1, sizeof rom, f); fclose(f);
        c8_reset(&c); c8_load(&c, rom, n); run(&c, 400);
        CHECK(c.fb[10 * C8_W + 0] && c.fb[10 * C8_W + 3] && !c.fb[10 * C8_W + 4], "ROM digitos: topo do '0' desenhado");
        CHECK(c.fb[11 * C8_W + 0] && !c.fb[11 * C8_W + 1] && c.fb[11 * C8_W + 3], "ROM digitos: lados do '0'");
    } else { printf("FALHOU: roms/digitos.ch8 em falta\n"); fails++; }

    /* Cartucho criado pelo make_cart.py (opcional: argv[1]) */
    if (argc > 1) {
        FILE *g = fopen(argv[1], "rb"); if (!g) { printf("FALHOU: abrir %s\n", argv[1]); return 1; }
        static uint8_t img[8192]; size_t n = fread(img, 1, sizeof img, g); fclose(g);
        cart_header_t h; cart_status_t s = cart_validate(img, n, &h);
        printf("cartucho '%s': %s\n", h.title, cart_status_str(s));
        CHECK(s == CART_OK, "cartucho do make_cart.py valido");
        img[n - 1] ^= 0x55;
        CHECK(cart_validate(img, n, NULL) == CART_BAD_CRC, "byte corrompido => CRC errado");
        img[0] = 'X';
        CHECK(cart_validate(img, n, NULL) == CART_BAD_MAGIC, "magic errado detetado");
    }
    printf(fails ? "\n%d FALHA(S)\n" : "\nTudo OK\n", fails);
    return fails != 0;
}
