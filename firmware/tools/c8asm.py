#!/usr/bin/env python3
"""Mini-assembler CHIP-8 (didático). Uso: python3 c8asm.py jogo.c8s saida.ch8
Sintaxe: uma instrução por linha, ';' começa um comentário, 'nome:' define uma etiqueta.
Registos V0..VF. Instruções: CLS RET JP CALL SE SNE LD ADD OR AND XOR SUB SHR SUBN SHL RND DRW SKP SKNP DB
Exemplos: LD V0, 5 | LD I, sprite | DRW V0, V1, 4 | JP loop | DB 0xF0, 0x90"""
import re, sys

def reg(t):
    m = re.fullmatch(r'[Vv]([0-9A-Fa-f])', t.strip())
    return int(m.group(1), 16) if m else None

def assemble(src: str) -> bytes:
    lines = []
    for raw in src.splitlines():
        s = raw.split(';')[0].strip()
        if s: lines.append(s)
    labels, items, pc = {}, [], 0x200
    for s in lines:
        while True:
            m = re.match(r'^([A-Za-z_]\w*):\s*(.*)$', s)
            if not m: break
            labels[m.group(1)] = pc; s = m.group(2)
        if not s: continue
        op, _, rest = s.partition(' ')
        args = [a.strip() for a in rest.split(',')] if rest.strip() else []
        op = op.upper(); items.append((pc, op, args, s))
        pc += len([a for a in args]) if op == 'DB' else 2
    def val(t, ctx):
        t = t.strip()
        if t in labels: return labels[t]
        try: return int(t, 0)
        except ValueError: raise SystemExit(f'valor invalido "{t}" em: {ctx}')
    out = bytearray()
    for pc, op, a, s in items:
        w = None
        r = [reg(x) for x in a]
        if op == 'DB':
            out += bytes(val(x, s) & 255 for x in a); continue
        if op == 'CLS': w = 0x00E0
        elif op == 'RET': w = 0x00EE
        elif op == 'JP': w = (0xB000 | val(a[1], s)) if len(a) == 2 else (0x1000 | val(a[0], s))
        elif op == 'CALL': w = 0x2000 | val(a[0], s)
        elif op == 'SE': w = (0x5000 | r[0] << 8 | r[1] << 4) if r[1] is not None else (0x3000 | r[0] << 8 | val(a[1], s) & 255)
        elif op == 'SNE': w = (0x9000 | r[0] << 8 | r[1] << 4) if r[1] is not None else (0x4000 | r[0] << 8 | val(a[1], s) & 255)
        elif op == 'OR': w = 0x8001 | r[0] << 8 | r[1] << 4
        elif op == 'AND': w = 0x8002 | r[0] << 8 | r[1] << 4
        elif op == 'XOR': w = 0x8003 | r[0] << 8 | r[1] << 4
        elif op == 'SUB': w = 0x8005 | r[0] << 8 | r[1] << 4
        elif op == 'SHR': w = 0x8006 | r[0] << 8 | (r[1] or 0) << 4
        elif op == 'SUBN': w = 0x8007 | r[0] << 8 | r[1] << 4
        elif op == 'SHL': w = 0x800E | r[0] << 8 | (r[1] or 0) << 4
        elif op == 'RND': w = 0xC000 | r[0] << 8 | val(a[1], s) & 255
        elif op == 'DRW': w = 0xD000 | r[0] << 8 | r[1] << 4 | val(a[2], s) & 15
        elif op == 'SKP': w = 0xE09E | r[0] << 8
        elif op == 'SKNP': w = 0xE0A1 | r[0] << 8
        elif op == 'ADD':
            if a[0].upper() == 'I': w = 0xF01E | r[1] << 8
            elif r[1] is not None: w = 0x8004 | r[0] << 8 | r[1] << 4
            else: w = 0x7000 | r[0] << 8 | val(a[1], s) & 255
        elif op == 'LD':
            d, sr = a[0].upper(), a[1].upper()
            if d == 'I': w = 0xA000 | val(a[1], s)
            elif d == 'DT': w = 0xF015 | r[1] << 8
            elif d == 'ST': w = 0xF018 | r[1] << 8
            elif d == 'F': w = 0xF029 | r[1] << 8
            elif d == 'B': w = 0xF033 | r[1] << 8
            elif d == '[I]': w = 0xF055 | r[1] << 8
            elif sr == 'DT': w = 0xF007 | r[0] << 8
            elif sr == 'K': w = 0xF00A | r[0] << 8
            elif sr == '[I]': w = 0xF065 | r[0] << 8
            elif r[1] is not None: w = 0x8000 | r[0] << 8 | r[1] << 4
            else: w = 0x6000 | r[0] << 8 | val(a[1], s) & 255
        if w is None: raise SystemExit(f'instrucao desconhecida: {s}')
        out += w.to_bytes(2, 'big')
    return bytes(out)

if __name__ == '__main__':
    if len(sys.argv) != 3: sys.exit(__doc__)
    rom = assemble(open(sys.argv[1], encoding='utf-8').read())
    open(sys.argv[2], 'wb').write(rom); print(f'{sys.argv[2]}: {len(rom)} bytes')
