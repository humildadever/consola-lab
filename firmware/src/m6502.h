/* Núcleo 6502 portátil (sem dependências de hardware): 151 opcodes oficiais, modo decimal (NMOS).
 * Os opcodes não oficiais são tratados como NOP de 1 byte. Não conta ciclos: conta instruções. */
#ifndef M6502_H
#define M6502_H
#include <stdint.h>
#include <stddef.h>

#define M6502_C 0x01
#define M6502_Z 0x02
#define M6502_I 0x04
#define M6502_D 0x08
#define M6502_B 0x10
#define M6502_U 0x20
#define M6502_V 0x40
#define M6502_N 0x80

typedef struct {
    uint8_t  a, x, y, sp, p;
    uint16_t pc;
    uint8_t  mem[65536];
} m6502_t;

void m6502_reset(m6502_t *c);                 /* pc lido de $FFFC/$FFFD */
void m6502_step(m6502_t *c);                  /* executa 1 instrução */
void m6502_irq(m6502_t *c);                   /* pedido de interrupção (ignorado se I=1) */
void m6502_nmi(m6502_t *c);
#endif
