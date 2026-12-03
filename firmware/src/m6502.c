#include "m6502.h"
#include <string.h>

#define RD(a) (c->mem[(uint16_t)(a)])
#define WR(a, v) (c->mem[(uint16_t)(a)] = (uint8_t)(v))

static inline void setnz(m6502_t *c, uint8_t v) {
    c->p = (uint8_t)((c->p & ~(M6502_N | M6502_Z)) | (v & 0x80) | (v == 0 ? M6502_Z : 0));
}
static inline void setf(m6502_t *c, uint8_t f, int on) { if (on) c->p |= f; else c->p &= (uint8_t)~f; }
static inline void push(m6502_t *c, uint8_t v) { c->mem[0x100 + c->sp] = v; c->sp--; }
static inline uint8_t pull(m6502_t *c) { c->sp++; return c->mem[0x100 + c->sp]; }
static inline uint16_t rd16(m6502_t *c, uint16_t a) { return (uint16_t)(RD(a) | RD(a + 1) << 8); }
static inline uint8_t fetch(m6502_t *c) { return c->mem[c->pc++]; }
static inline uint16_t fetch16(m6502_t *c) { uint16_t l = fetch(c); return (uint16_t)(l | fetch(c) << 8); }

void m6502_reset(m6502_t *c) {
    c->a = c->x = c->y = 0; c->sp = 0xFD; c->p = M6502_U | M6502_I;
    c->pc = rd16(c, 0xFFFC);
}

static void interrupt(m6502_t *c, uint16_t vec, int brk) {
    push(c, c->pc >> 8); push(c, c->pc & 0xFF);
    push(c, (uint8_t)((c->p | M6502_U) & ~M6502_B) | (brk ? M6502_B : 0));
    c->p |= M6502_I; c->pc = rd16(c, vec);
}
void m6502_irq(m6502_t *c) { if (!(c->p & M6502_I)) interrupt(c, 0xFFFE, 0); }
void m6502_nmi(m6502_t *c) { interrupt(c, 0xFFFA, 0); }

static void adc(m6502_t *c, uint8_t v) {
    unsigned a = c->a, cin = c->p & M6502_C;
    if (c->p & M6502_D) {
        int al = (a & 0xF) + (v & 0xF) + (int)cin;
        if (al >= 0x0A) al = ((al + 6) & 0x0F) + 0x10;
        int s = (int)(a & 0xF0) + (int)(v & 0xF0) + al;
        unsigned bin = a + v + cin;
        setf(c, M6502_Z, (bin & 0xFF) == 0);
        setf(c, M6502_N, s & 0x80);
        setf(c, M6502_V, ((a ^ (unsigned)s) & (v ^ (unsigned)s) & 0x80) != 0);
        if (s >= 0xA0) s += 0x60;
        setf(c, M6502_C, s >= 0x100);
        c->a = (uint8_t)s;
    } else {
        unsigned s = a + v + cin;
        setf(c, M6502_C, s > 0xFF);
        setf(c, M6502_V, (~(a ^ v) & (a ^ s) & 0x80) != 0);
        c->a = (uint8_t)s; setnz(c, c->a);
    }
}
static void sbc(m6502_t *c, uint8_t v) {
    unsigned a = c->a, cin = c->p & M6502_C;
    unsigned bin = a - v - (1 - cin);
    if (c->p & M6502_D) {
        int al = (int)(a & 0xF) - (int)(v & 0xF) + (int)cin - 1;
        if (al < 0) al = ((al - 6) & 0x0F) - 0x10;
        int s = (int)(a & 0xF0) - (int)(v & 0xF0) + al;
        if (s < 0) s -= 0x60;
        setf(c, M6502_C, bin < 0x100);
        setf(c, M6502_V, ((a ^ v) & (a ^ bin) & 0x80) != 0);
        setnz(c, (uint8_t)bin);
        c->a = (uint8_t)s;
    } else {
        setf(c, M6502_C, bin < 0x100);
        setf(c, M6502_V, ((a ^ v) & (a ^ bin) & 0x80) != 0);
        c->a = (uint8_t)bin; setnz(c, c->a);
    }
}
static void cmp(m6502_t *c, uint8_t r, uint8_t v) { setf(c, M6502_C, r >= v); setnz(c, (uint8_t)(r - v)); }

/* modos de endereçamento (devolve o endereço efetivo) */
enum { IMM, ZP, ZPX, ZPY, ABS, ABX, ABY, IZX, IZY };
static uint16_t ea(m6502_t *c, int m) {
    switch (m) {
    case IMM: return c->pc++;
    case ZP:  return fetch(c);
    case ZPX: return (uint8_t)(fetch(c) + c->x);
    case ZPY: return (uint8_t)(fetch(c) + c->y);
    case ABS: return fetch16(c);
    case ABX: return (uint16_t)(fetch16(c) + c->x);
    case ABY: return (uint16_t)(fetch16(c) + c->y);
    case IZX: { uint8_t z = (uint8_t)(fetch(c) + c->x); return (uint16_t)(RD(z) | RD((uint8_t)(z + 1)) << 8); }
    default:  { uint8_t z = fetch(c); return (uint16_t)((RD(z) | RD((uint8_t)(z + 1)) << 8) + c->y); }
    }
}

void m6502_step(m6502_t *c) {
    uint8_t op = fetch(c);
    int aaa = op >> 5, bbb = (op >> 2) & 7, cc = op & 3;

    /* ramos condicionais: xxy10000 */
    if ((op & 0x1F) == 0x10) {
        static const uint8_t flag[4] = { M6502_N, M6502_V, M6502_C, M6502_Z };
        int8_t off = (int8_t)fetch(c);
        int set = (c->p & flag[aaa >> 1]) != 0;
        if (set == (aaa & 1)) c->pc = (uint16_t)(c->pc + off);
        return;
    }
    switch (op) {
    case 0x00: c->pc++; interrupt(c, 0xFFFE, 1); return;            /* BRK */
    case 0x20: { uint16_t t = fetch16(c); uint16_t r = (uint16_t)(c->pc - 1); push(c, r >> 8); push(c, r & 0xFF); c->pc = t; return; } /* JSR */
    case 0x40: c->p = (uint8_t)((pull(c) & ~M6502_B) | M6502_U); { uint8_t l = pull(c); c->pc = (uint16_t)(l | pull(c) << 8); } return; /* RTI */
    case 0x60: { uint8_t l = pull(c); c->pc = (uint16_t)((l | pull(c) << 8) + 1); return; }  /* RTS */
    case 0x08: push(c, c->p | M6502_B | M6502_U); return;           /* PHP */
    case 0x28: c->p = (uint8_t)((pull(c) & ~M6502_B) | M6502_U); return; /* PLP */
    case 0x48: push(c, c->a); return;                               /* PHA */
    case 0x68: c->a = pull(c); setnz(c, c->a); return;              /* PLA */
    case 0x88: c->y--; setnz(c, c->y); return;                      /* DEY */
    case 0xA8: c->y = c->a; setnz(c, c->y); return;                 /* TAY */
    case 0xC8: c->y++; setnz(c, c->y); return;                      /* INY */
    case 0xE8: c->x++; setnz(c, c->x); return;                      /* INX */
    case 0x18: setf(c, M6502_C, 0); return;
    case 0x38: setf(c, M6502_C, 1); return;
    case 0x58: setf(c, M6502_I, 0); return;
    case 0x78: setf(c, M6502_I, 1); return;
    case 0xB8: setf(c, M6502_V, 0); return;
    case 0xD8: setf(c, M6502_D, 0); return;
    case 0xF8: setf(c, M6502_D, 1); return;
    case 0x8A: c->a = c->x; setnz(c, c->a); return;                 /* TXA */
    case 0x9A: c->sp = c->x; return;                                /* TXS */
    case 0xAA: c->x = c->a; setnz(c, c->x); return;                 /* TAX */
    case 0xBA: c->x = c->sp; setnz(c, c->x); return;                /* TSX */
    case 0xCA: c->x--; setnz(c, c->x); return;                      /* DEX */
    case 0x98: c->a = c->y; setnz(c, c->a); return;                 /* TYA */
    case 0xEA: return;
    case 0x4C: c->pc = fetch16(c); return;                          /* JMP abs */
    case 0x6C: { uint16_t p = fetch16(c); c->pc = (uint16_t)(RD(p) | RD((p & 0xFF00) | ((p + 1) & 0xFF)) << 8); return; } /* JMP (ind) com o erro da página */
    }

    if (cc == 1) {
        static const uint8_t M[8] = { IZX, ZP, IMM, ABS, IZY, ZPX, ABY, ABX };
        if (aaa == 4 && bbb == 2) return;                            /* STA # não existe */
        uint16_t a = ea(c, M[bbb]);
        switch (aaa) {
        case 0: c->a |= RD(a); setnz(c, c->a); break;
        case 1: c->a &= RD(a); setnz(c, c->a); break;
        case 2: c->a ^= RD(a); setnz(c, c->a); break;
        case 3: adc(c, RD(a)); break;
        case 4: WR(a, c->a); break;
        case 5: c->a = RD(a); setnz(c, c->a); break;
        case 6: cmp(c, c->a, RD(a)); break;
        case 7: sbc(c, RD(a)); break;
        }
        return;
    }
    if (cc == 2) {
        if (bbb == 2 && aaa < 4) {                                   /* ASL/ROL/LSR/ROR A */
            uint8_t v = c->a, cin = c->p & M6502_C;
            switch (aaa) {
            case 0: setf(c, M6502_C, v & 0x80); v = (uint8_t)(v << 1); break;
            case 1: setf(c, M6502_C, v & 0x80); v = (uint8_t)(v << 1 | cin); break;
            case 2: setf(c, M6502_C, v & 1); v >>= 1; break;
            default: setf(c, M6502_C, v & 1); v = (uint8_t)(v >> 1 | cin << 7); break;
            }
            c->a = v; setnz(c, v); return;
        }
        if (bbb == 0 && aaa != 5) return;                             /* só LDX # existe aqui */
        if (bbb == 2 || bbb == 4 || bbb == 6) return;                 /* não oficiais */
        int m;
        switch (bbb) {
        case 0: m = IMM; break; case 1: m = ZP; break; case 3: m = ABS; break;
        case 5: m = (aaa == 4 || aaa == 5) ? ZPY : ZPX; break;
        default: m = (aaa == 5) ? ABY : ABX; break;                   /* bbb == 7 */
        }
        if (aaa < 4 && (m == IMM)) return;
        if (aaa == 4 && (m == IMM || m == ABX || m == ABY)) return;   /* STX só zp, zp,Y e abs */
        if (aaa == 5 && m == ZPX) m = ZPY;
        uint16_t a = ea(c, m);
        uint8_t v, cin = c->p & M6502_C;
        switch (aaa) {
        case 0: v = RD(a); setf(c, M6502_C, v & 0x80); v = (uint8_t)(v << 1); WR(a, v); setnz(c, v); break;
        case 1: v = RD(a); setf(c, M6502_C, v & 0x80); v = (uint8_t)(v << 1 | cin); WR(a, v); setnz(c, v); break;
        case 2: v = RD(a); setf(c, M6502_C, v & 1); v >>= 1; WR(a, v); setnz(c, v); break;
        case 3: v = RD(a); setf(c, M6502_C, v & 1); v = (uint8_t)(v >> 1 | cin << 7); WR(a, v); setnz(c, v); break;
        case 4: WR(a, c->x); break;
        case 5: c->x = RD(a); setnz(c, c->x); break;
        case 6: v = (uint8_t)(RD(a) - 1); WR(a, v); setnz(c, v); break;
        default: v = (uint8_t)(RD(a) + 1); WR(a, v); setnz(c, v); break;
        }
        return;
    }
    if (cc == 0) {
        static const uint8_t M[8] = { IMM, ZP, 0, ABS, 0, ZPX, 0, ABX };
        if (bbb == 2 || bbb == 4 || bbb == 6) return;
        if (aaa == 0 || aaa == 2 || aaa == 3) {                       /* só BIT (1) e as de aaa>=4 existem; 0x4C e 0x6C já tratadas */
            if (aaa != 1) { return; }
        }
        if (aaa == 1 && !(bbb == 1 || bbb == 3)) return;              /* BIT: zp, abs */
        if (aaa == 4 && (bbb == 0 || bbb == 7)) return;               /* STY: zp, abs, zp,X */
        if (aaa == 5 && bbb == 0) { uint16_t a = ea(c, IMM); c->y = RD(a); setnz(c, c->y); return; }
        if ((aaa == 6 || aaa == 7) && (bbb == 5 || bbb == 7)) return; /* CPY/CPX: imm, zp, abs */
        uint16_t a = ea(c, M[bbb]);
        switch (aaa) {
        case 1: { uint8_t v = RD(a); setf(c, M6502_Z, (c->a & v) == 0); setf(c, M6502_N, v & 0x80); setf(c, M6502_V, v & 0x40); break; }
        case 4: WR(a, c->y); break;
        case 5: c->y = RD(a); setnz(c, c->y); break;
        case 6: cmp(c, c->y, RD(a)); break;
        case 7: cmp(c, c->x, RD(a)); break;
        }
    }
}
