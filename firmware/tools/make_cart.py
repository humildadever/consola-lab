#!/usr/bin/env python3
"""Cria uma imagem de cartucho PIXEL-1 a partir de uma ROM.
Uso: python3 make_cart.py jogo.ch8 "Título" saida.pxl [--save]"""
import struct, sys, zlib

def build(rom: bytes, title: str, save: bool = False, core: int = 0) -> bytes:
    entry = 64
    size = entry + len(rom)
    crc = zlib.crc32(rom) & 0xFFFFFFFF
    t = title.encode("ascii", "replace")[:31].ljust(32, b"\0")
    hdr = struct.pack("<4sHH32sIIIB11s", b"PXL1", 1, 1 if save else 0, t, entry, size, crc, core, b"\0" * 11)
    assert len(hdr) == 64
    return hdr + rom

if __name__ == "__main__":
    a = [x for x in sys.argv[1:] if not x.startswith("--")]
    if len(a) != 3:
        sys.exit(__doc__)
    core = 1 if "--core6502" in sys.argv else 0
    open(a[2], "wb").write(build(open(a[0], "rb").read(), a[1], "--save" in sys.argv, core))
    print("cartucho criado:", a[2])
