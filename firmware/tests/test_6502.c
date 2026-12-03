/* Testes do núcleo 6502 e da máquina PIXEL-6502 no PC.
 * Uso: test_6502 [6502_functional_test.bin]  (o ficheiro de Klaus Dormann é opcional e não vem no repositório) */
#include <stdio.h>
#include <string.h>
#include "pix6502.h"

static int fails;
#define CHECK(c, msg) do { if (!(c)) { printf("FALHOU: %s\n", msg); fails++; } else printf("ok: %s\n", msg); } while (0)

static m6502_t cpu;
static void run_bytes(const uint8_t *p, size_t n, int steps) {
    pix_load(&cpu, p, n); while (steps--) m6502_step(&cpu);
}
static size_t readf(const char *path, uint8_t *dst, size_t max) {
    FILE *f = fopen(path, "rb"); if (!f) return 0; size_t n = fread(dst, 1, max, f); fclose(f); return n;
}
static int count_px(void) { int n = 0; for (int i = 0; i < 1024; i++) n += cpu.mem[PIX_FB + i] != 0; return n; }

int main(int argc, char **argv) {
    { const uint8_t p[] = { 0xA9, 0xFF, 0x69, 0x02 };               /* LDA #$FF ; ADC #2 */
      run_bytes(p, sizeof p, 2);
      CHECK(cpu.a == 1 && (cpu.p & M6502_C) && !(cpu.p & M6502_Z), "ADC: $FF + 2 = $01 com carry"); }
    { const uint8_t p[] = { 0xF8, 0x18, 0xA9, 0x45, 0x69, 0x38 };   /* SED CLC LDA #$45 ADC #$38 */
      run_bytes(p, sizeof p, 4);
      CHECK(cpu.a == 0x83, "ADC decimal: 45 + 38 = 83"); }
    { const uint8_t p[] = { 0xF8, 0x38, 0xA9, 0x46, 0xE9, 0x12 };   /* SED SEC LDA #$46 SBC #$12 */
      run_bytes(p, sizeof p, 4);
      CHECK(cpu.a == 0x34 && (cpu.p & M6502_C), "SBC decimal: 46 - 12 = 34"); }
    { const uint8_t p[] = { 0x38, 0xA9, 0x50, 0xE9, 0xB0 };          /* SEC LDA #$50 SBC #$B0 */
      run_bytes(p, sizeof p, 3);
      CHECK(cpu.a == 0xA0 && (cpu.p & M6502_V) && !(cpu.p & M6502_C), "SBC: $50 - $B0 activa V e limpa C"); }
    { const uint8_t p[] = { 0x20, 0x07, 0x06, 0xA2, 0x05, 0x00, 0x00, 0xA0, 0x09, 0x60 };  /* JSR sub ; LDX #5 ; ... sub: LDY #9 ; RTS */
      run_bytes(p, sizeof p, 4);
      CHECK(cpu.y == 9 && cpu.x == 5 && cpu.sp == 0xFD, "JSR / RTS voltam ao sítio certo e deixam a pilha limpa"); }
    { const uint8_t p[] = { 0xA2, 0x03, 0xCA, 0xD0, 0xFD, 0xA9, 0x77 };   /* LDX #3 ; loop: DEX ; BNE loop ; LDA #$77 */
      run_bytes(p, sizeof p, 1 + 3 * 2 + 1);
      CHECK(cpu.x == 0 && cpu.a == 0x77, "ciclo com DEX/BNE termina e continua"); }
    { const uint8_t p[] = { 0xA9, 0x00, 0x85, 0x20, 0xE6, 0x20, 0xE6, 0x20, 0xA5, 0x20, 0x0A, 0x2A };   /* INC zp duas vezes, ASL, ROL */
      run_bytes(p, sizeof p, 6);
      CHECK(cpu.a == 4 && cpu.mem[0x20] == 2, "INC na memória, ASL e ROL"); }
    { const uint8_t p[] = { 0xA9, 0x00, 0x00 };                        /* BRK no fim */
      pix_load(&cpu, p, sizeof p); int run = pix_frame(&cpu, 0, 100);
      CHECK(run == 0, "BRK pára a máquina PIXEL-6502"); }

    /* programas de exemplo */
    static uint8_t prog[4096]; size_t n;
    n = readf("roms6502/quica.bin", prog, sizeof prog);
    CHECK(n > 0, "quica.bin carrega");
    pix_load(&cpu, prog, n);
    for (int f = 0; f < 600; f++) pix_frame(&cpu, 0, 4000);
    CHECK(cpu.mem[PIX_FB + 9 * 32 + 5] != 0 && count_px() > 40, "quica: desenha um rasto de pixéis ao longo de 10 s");
    {   int maxx = 0, maxy = 0, minx = 99, miny = 99;
        for (int y = 0; y < 32; y++) for (int x = 0; x < 32; x++) if (cpu.mem[PIX_FB + y * 32 + x]) { if (x > maxx) maxx = x; if (y > maxy) maxy = y; if (x < minx) minx = x; if (y < miny) miny = y; }
        CHECK(maxx == 31 && minx == 0 && maxy == 31 && miny == 0, "quica: toca nas quatro paredes"); }

    n = readf("roms6502/pintor.bin", prog, sizeof prog);
    CHECK(n > 0, "pintor.bin carrega");
    pix_load(&cpu, prog, n);
    for (int f = 0; f < 10; f++) pix_frame(&cpu, 0, 4000);
    CHECK(cpu.mem[PIX_FB + 16 * 32 + 16] == 2 && count_px() == 1, "pintor: cursor vermelho no meio");
    for (int f = 0; f < 40; f++) pix_frame(&cpu, 4, 4000);   /* direita durante 40 frames: ~10 passos */
    CHECK(cpu.mem[PIX_FB + 16 * 32 + 26] == 2 && cpu.mem[PIX_FB + 16 * 32 + 16] == 2, "pintor: a tecla 4 anda para a direita deixando tinta");
    pix_frame(&cpu, 0, 4000);
    for (int f = 0; f < 3; f++) pix_frame(&cpu, 5, 4000);    /* A premida (um só clique) */
    pix_frame(&cpu, 0, 4000);
    for (int f = 0; f < 12; f++) pix_frame(&cpu, 2, 4000);   /* baixo: ~3 passos */
    CHECK(cpu.mem[PIX_FB + 19 * 32 + 26] == 3, "pintor: A muda de cor uma vez por clique e a tecla 2 desce");
    pix_frame(&cpu, 0, 4000);
    for (int f = 0; f < 3; f++) pix_frame(&cpu, 6, 4000);    /* B: limpa */
    pix_frame(&cpu, 0, 4000);
    CHECK(count_px() == 1, "pintor: B limpa o ecrã e deixa só o cursor");

    /* teste funcional de Klaus Dormann, se o ficheiro foi dado */
    if (argc > 1) {
        static m6502_t big; size_t m = readf(argv[1], big.mem, 65536);
        if (m == 65536) {
            big.pc = 0x400; big.sp = 0xFD; big.p = 0x24;
            unsigned long long k = 0; uint16_t last;
            do { last = big.pc; m6502_step(&big); k++; } while (big.pc != last && k < 100000000ULL);
            printf("funcional: PC parou em %04X após %llu instruções\n", big.pc, k);
            CHECK(big.pc == 0x3469, "teste funcional de Klaus Dormann: sucesso em $3469");
        } else { printf("FALHOU: ficheiro funcional com tamanho errado\n"); fails++; }
    } else puts("(teste funcional de Dormann não corrido: passa o caminho do 6502_functional_test.bin)");

    printf(fails ? "\n%d teste(s) falharam\n" : "\nTodos os testes passaram\n", fails);
    return fails != 0;
}
