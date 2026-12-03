/* Formato de cartucho PIXEL-1 (cabeçalho de 64 bytes, little-endian). */
#ifndef CART_H
#define CART_H
#include <stdint.h>
#include <stddef.h>

#define CART_MAGIC "PXL1"
#define CART_HDR_SIZE 64

#define CART_CORE_CHIP8 0
#define CART_CORE_6502 1

typedef struct __attribute__((packed)) {
    char     magic[4];       /* "PXL1" */
    uint16_t version;        /* 1 */
    uint16_t flags;          /* bit0: tem save */
    char     title[32];
    uint32_t entry_offset;   /* onde começam os dados do jogo */
    uint32_t size;           /* tamanho total do cartucho */
    uint32_t crc32;          /* CRC32 dos bytes [entry_offset, size) */
    uint8_t  core;           /* 0 = CHIP-8, 1 = 6502 (máquina PIXEL-6502) */
    uint8_t  reserved[11];
} cart_header_t;

uint32_t cart_crc32(const uint8_t *p, size_t n);
typedef enum { CART_OK = 0, CART_BAD_MAGIC, CART_BAD_VERSION, CART_BAD_RANGE, CART_BAD_CRC } cart_status_t;
/* Valida um cartucho completo em memória (útil em testes no PC). */
cart_status_t cart_validate(const uint8_t *img, size_t len, cart_header_t *out);
const char *cart_status_str(cart_status_t s);
#endif
