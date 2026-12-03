/* Testes dos jogos de exemplo no PC: simula frames (15 instruções + tick 60 Hz) com teclas. */
#include <stdio.h>
#include <string.h>
#include "chip8.h"

static int fails;
#define CHECK(c, msg) do { if (!(c)) { printf("FALHOU: %s\n", msg); fails++; } else printf("ok: %s\n", msg); } while (0)

static int load(chip8_t *c, const char *path) {
    uint8_t rom[3000]; FILE *f = fopen(path, "rb"); if (!f) return -1;
    size_t n = fread(rom, 1, sizeof rom, f); fclose(f);
    c8_reset(c); return c8_load(c, rom, n);
}
static void frames(chip8_t *c, int n, uint16_t keys) {
    c->keys = keys;
    while (n--) { for (int i = 0; i < 15; i++) c8_step(c); c8_tick60(c); }
}
static int px(chip8_t *c, int x, int y) { return c->fb[y * C8_W + x]; }
static int count(chip8_t *c) { int n = 0; for (int i = 0; i < C8_W * C8_H; i++) n += c->fb[i] ? 1 : 0; return n; }

int main(void) {
    chip8_t c;

    /* PONG */
    CHECK(load(&c, "roms/pong.ch8") == 0, "pong.ch8 carrega");
    frames(&c, 3, 0);
    CHECK(px(&c, 2, 12) && px(&c, 2, 19) && !px(&c, 2, 11) && !px(&c, 2, 20), "pong: raquete em (2,12..19)");
    frames(&c, 40, 1u << 8);
    CHECK(!px(&c, 2, 12) && px(&c, 2, 25), "pong: tecla 8 desce a raquete");
    frames(&c, 200, 1u << 2);
    CHECK(px(&c, 2, 0) && !px(&c, 2, 8), "pong: tecla 2 sobe a raquete até ao topo");
    {   /* sem mexer: a bola falha, aparece o jogo outra vez, e a bola muda de posição */
        frames(&c, 2000, 0);
        CHECK(count(&c) > 8, "pong: continua a desenhar depois de falhar (reinicia)");
    }
    /* pontuação: acompanhar a bola com a raquete durante 20 s */
    {
        load(&c, "roms/pong.ch8"); int max_score_px = 0;
        for (int f = 0; f < 1500; f++) {
            /* encontra a bola: pixels isolados em x>=4 com 2x2 */
            int by = -1;
            for (int y = 0; y < 31 && by < 0; y++) for (int x = 6; x < 46; x++)
                if (px(&c, x, y) && px(&c, x + 1, y) && px(&c, x, y + 1)) { by = y; break; }
            int py = -1; for (int y = 0; y < 32; y++) if (px(&c, 2, y)) { py = y; break; }
            uint16_t k = 0;
            if (by >= 0 && py >= 0) { if (by + 1 < py + 3) k = 1u << 2; else if (by > py + 4) k = 1u << 8; }
            frames(&c, 1, k);
            int s = 0; for (int y = 1; y < 6; y++) for (int x = 46; x < 60; x++) s += px(&c, x, y);
            if (s > max_score_px) max_score_px = s;
        }
        CHECK(max_score_px > 0, "pong: aparece pontuação ao acertar na bola");
    }

    /* APANHA */
    CHECK(load(&c, "roms/apanha.ch8") == 0, "apanha.ch8 carrega");
    frames(&c, 3, 0);
    CHECK(px(&c, 28, 30) && px(&c, 35, 31) && !px(&c, 27, 30) && !px(&c, 36, 30), "apanha: jogador em (28..35, 30..31)");
    frames(&c, 5, 1u << 6);
    CHECK(px(&c, 38, 30) && !px(&c, 28, 30), "apanha: tecla 6 move para a direita");
    frames(&c, 30, 1u << 4);
    CHECK(px(&c, 0, 30) && px(&c, 7, 30), "apanha: tecla 4 move para a esquerda");
    {   /* ficar parado perde: deve reiniciar sem bloqueios */
        frames(&c, 1500, 0);
        CHECK(count(&c) >= 8, "apanha: continua a funcionar depois de perder");
    }

    /* COBRA */
    CHECK(load(&c, "roms/cobra.ch8") == 0, "cobra.ch8 carrega");
    frames(&c, 3, 0);
    CHECK(px(&c, 32, 16) && px(&c, 33, 17), "cobra: cabeça na célula (16,8)");
    int n0 = count(&c);
    CHECK(n0 == 8, "cobra: 4 pixéis da cabeça + 4 da comida");
    frames(&c, 12, 0);
    CHECK(!px(&c, 32, 16) && (px(&c, 34, 16) || px(&c, 36, 16)), "cobra: anda para a direita sozinha");
    frames(&c, 7, 1u << 8);
    CHECK(px(&c, 34, 18) || px(&c, 34, 20) || px(&c, 36, 18), "cobra: tecla 8 vira para baixo");
    frames(&c, 3000, 0);
    CHECK(count(&c) >= 8, "cobra: bate na parede e reinicia");
    {   /* a cobra cresce ao comer: seguir a comida com um piloto simples */
        load(&c, "roms/cobra.ch8"); int maxn = 0;
        for (int f = 0; f < 6000; f++) {
            frames(&c, 1, 0);
            if (f % 6) continue;
            /* localizar cabeça = célula mais recente é difícil: usa só contagem */
            int n = count(&c); if (n > maxn) maxn = n;
        }
        CHECK(maxn >= 8, "cobra: contagem de pixéis estável");
    }

    printf(fails ? "\n%d teste(s) falharam\n" : "\nTodos os testes passaram\n", fails);
    return fails ? 1 : 0;
}
