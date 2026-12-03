#!/usr/bin/env python3
"""Mini-assemblador 6502 (instruções oficiais). Uso: asm6502.py fonte.s saida.bin
Sintaxe: rótulo:  | NOME = expr | .org $0600 | .db 1,2,$FF | .dw rotulo | ; comentário
Operandos: #expr  expr  expr,X  expr,Y  (expr,X)  (expr),Y  (expr)  A
Valores: $hex  %binário  decimal  rótulos  <rotulo (byte baixo)  >rotulo (byte alto)  e + -"""
import re, sys

def build_table():
    t = {}
    c1 = ["ORA", "AND", "EOR", "ADC", "STA", "LDA", "CMP", "SBC"]
    m1 = ["izx", "zp", "imm", "abs", "izy", "zpx", "aby", "abx"]
    for a, n in enumerate(c1):
        for b, m in enumerate(m1):
            if n == "STA" and m == "imm":
                continue
            t[(n, m)] = a << 5 | b << 2 | 1
    c2 = ["ASL", "ROL", "LSR", "ROR"]
    for a, n in enumerate(c2):
        for b, m in [(1, "zp"), (2, "acc"), (3, "abs"), (5, "zpx"), (7, "abx")]:
            t[(n, m)] = a << 5 | b << 2 | 2
    for b, m in [(1, "zp"), (3, "abs"), (5, "zpy")]:
        t[("STX", m)] = 4 << 5 | b << 2 | 2
    for b, m in [(0, "imm"), (1, "zp"), (3, "abs"), (5, "zpy"), (7, "aby")]:
        t[("LDX", m)] = 5 << 5 | b << 2 | 2
    for a, n in [(6, "DEC"), (7, "INC")]:
        for b, m in [(1, "zp"), (3, "abs"), (5, "zpx"), (7, "abx")]:
            t[(n, m)] = a << 5 | b << 2 | 2
    t[("BIT", "zp")] = 0x24; t[("BIT", "abs")] = 0x2C
    t[("JMP", "abs")] = 0x4C; t[("JMP", "ind")] = 0x6C; t[("JSR", "abs")] = 0x20
    for n, o in [("STY", {"zp": 0x84, "abs": 0x8C, "zpx": 0x94}),
                 ("LDY", {"imm": 0xA0, "zp": 0xA4, "abs": 0xAC, "zpx": 0xB4, "abx": 0xBC}),
                 ("CPY", {"imm": 0xC0, "zp": 0xC4, "abs": 0xCC}),
                 ("CPX", {"imm": 0xE0, "zp": 0xE4, "abs": 0xEC})]:
        for m, v in o.items():
            t[(n, m)] = v
    for n, v in [("BPL", 0x10), ("BMI", 0x30), ("BVC", 0x50), ("BVS", 0x70), ("BCC", 0x90), ("BCS", 0xB0), ("BNE", 0xD0), ("BEQ", 0xF0)]:
        t[(n, "rel")] = v
    for n, v in [("BRK", 0x00), ("RTI", 0x40), ("RTS", 0x60), ("PHP", 0x08), ("PLP", 0x28), ("PHA", 0x48), ("PLA", 0x68),
                 ("DEY", 0x88), ("TAY", 0xA8), ("INY", 0xC8), ("INX", 0xE8), ("CLC", 0x18), ("SEC", 0x38), ("CLI", 0x58),
                 ("SEI", 0x78), ("CLV", 0xB8), ("CLD", 0xD8), ("SED", 0xF8), ("TXA", 0x8A), ("TXS", 0x9A), ("TAX", 0xAA),
                 ("TSX", 0xBA), ("DEX", 0xCA), ("TYA", 0x98), ("NOP", 0xEA)]:
        t[(n, "imp")] = v
    return t

TABLE = build_table()
SIZE = {"imp": 1, "acc": 1, "imm": 2, "zp": 2, "zpx": 2, "zpy": 2, "izx": 2, "izy": 2, "rel": 2, "abs": 3, "abx": 3, "aby": 3, "ind": 3}
BRANCH = {n for (n, m) in TABLE if m == "rel"}

def value(expr, sym, final):
    e = expr.strip()
    hi = lo = False
    if e.startswith("<"): lo, e = True, e[1:]
    elif e.startswith(">"): hi, e = True, e[1:]
    e = re.sub(r"\$([0-9A-Fa-f]+)", lambda m: str(int(m.group(1), 16)), e)
    e = re.sub(r"%([01]+)", lambda m: str(int(m.group(1), 2)), e)
    def rep(m):
        w = m.group(0)
        if w in sym: return str(sym[w])
        if final: raise SystemExit(f"símbolo desconhecido: {w}")
        return "0"
    e = re.sub(r"[A-Za-z_][A-Za-z_0-9]*", rep, e)
    if not re.fullmatch(r"[0-9+\-*() ]*", e): raise SystemExit(f"expressão inválida: {expr}")
    v = int(eval(e))
    if lo: v &= 0xFF
    if hi: v = (v >> 8) & 0xFF
    return v

def parse_operand(op):
    o = op.strip()
    if o == "": return "imp", ""
    if o.upper() == "A": return "acc", ""
    if o.startswith("#"): return "imm", o[1:]
    m = re.fullmatch(r"\((.*),\s*[Xx]\)", o)
    if m: return "izx", m.group(1)
    m = re.fullmatch(r"\((.*)\)\s*,\s*[Yy]", o)
    if m: return "izy", m.group(1)
    m = re.fullmatch(r"\((.*)\)", o)
    if m: return "ind", m.group(1)
    m = re.fullmatch(r"(.*),\s*([XxYy])", o)
    if m: return ("m" + m.group(2).lower()), m.group(1)
    return "m", o

def assemble(src):
    lines = []
    for raw in src.splitlines():
        l = raw.split(";")[0].strip()
        if l: lines.append(l)
    sym = {}; decided = {}
    out = None
    for final in (False, True):
        pc = 0; org = None; data = bytearray()
        for i, l in enumerate(lines):
            m = re.match(r"([A-Za-z_][A-Za-z_0-9]*)\s*:\s*(.*)", l)
            if m:
                sym[m.group(1)] = pc; l = m.group(2).strip()
                if not l: continue
            m = re.match(r"([A-Za-z_][A-Za-z_0-9]*)\s*=\s*(.*)", l)
            if m: sym[m.group(1)] = value(m.group(2), sym, final); continue
            if l.lower().startswith(".org"):
                pc = value(l[4:], sym, True)
                if org is None: org = pc
                elif pc != org + len(data): raise SystemExit(".org só pode aparecer uma vez (ou continuar sem saltos)")
                continue
            if l.lower().startswith((".db", ".dw")):
                items = [x for x in l[3:].split(",")]
                for it in items:
                    v = value(it, sym, final)
                    if l.lower().startswith(".db"): data.append(v & 0xFF); pc += 1
                    else: data += bytes([v & 0xFF, (v >> 8) & 0xFF]); pc += 2
                continue
            parts = l.split(None, 1); n = parts[0].upper(); opd = parts[1] if len(parts) > 1 else ""
            mode, ex = parse_operand(opd)
            if n in BRANCH: mode = "rel"
            if mode == "imp" and (n, "imp") not in TABLE and (n, "acc") in TABLE: mode = "acc"
            if mode in ("m", "mx", "my"):
                suf = {"m": "", "mx": "x", "my": "y"}[mode]
                v = value(ex, sym, final)
                if i not in decided:
                    known = not re.search(r"[A-Za-z_]", re.sub(r"\$[0-9A-Fa-f]+", "", ex)) or all(w in sym for w in re.findall(r"[A-Za-z_][A-Za-z_0-9]*", re.sub(r"\$[0-9A-Fa-f]+", "", ex)))
                    decided[i] = "zp" if (known and v < 256 and (n, "zp" + suf) in TABLE) else "abs"
                mode = ("ab" + suf) if (decided[i] == "abs" and suf) else decided[i] + suf
                if decided[i] == "abs" and (n, mode) not in TABLE:
                    raise SystemExit(f"modo inválido: {l}")
            if (n, mode) not in TABLE: raise SystemExit(f"instrução inválida: {l}")
            if org is None: raise SystemExit("falta .org antes do código")
            op = TABLE[(n, mode)]; data.append(op)
            if mode == "rel":
                tgt = value(ex, sym, final); off = tgt - (pc + 2)
                if final and not -128 <= off <= 127: raise SystemExit(f"ramo demasiado longe: {l}")
                data.append(off & 0xFF)
            elif SIZE[mode] == 2:
                v = value(ex, sym, final)
                if final and not -128 <= v <= 255: raise SystemExit(f"valor fora de 8 bits: {l}")
                data.append(v & 0xFF)
            elif SIZE[mode] == 3:
                v = value(ex, sym, final); data += bytes([v & 0xFF, (v >> 8) & 0xFF])
            pc += SIZE[mode]
        out = (org, bytes(data))
    return out

if __name__ == "__main__":
    if len(sys.argv) != 3: sys.exit(__doc__)
    org, b = assemble(open(sys.argv[1], encoding="utf-8").read())
    open(sys.argv[2], "wb").write(b)
    print(f"{sys.argv[2]}: {len(b)} bytes, origem ${org:04X}")
