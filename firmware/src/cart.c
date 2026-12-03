#include "cart.h"
#include <string.h>

uint32_t cart_crc32(const uint8_t *p, size_t n) {
    uint32_t c = 0xFFFFFFFFu;
    while (n--) { c ^= *p++; for (int i = 0; i < 8; i++) c = (c >> 1) ^ (0xEDB88320u & (uint32_t)-(int32_t)(c & 1)); }
    return ~c;
}

cart_status_t cart_validate(const uint8_t *img, size_t len, cart_header_t *out) {
    cart_header_t h;
    if (len < CART_HDR_SIZE) return CART_BAD_RANGE;
    memcpy(&h, img, sizeof h);
    if (memcmp(h.magic, CART_MAGIC, 4) != 0) return CART_BAD_MAGIC;
    if (h.version != 1) return CART_BAD_VERSION;
    if (h.entry_offset < CART_HDR_SIZE || h.size > len || h.entry_offset > h.size) return CART_BAD_RANGE;
    if (cart_crc32(img + h.entry_offset, h.size - h.entry_offset) != h.crc32) return CART_BAD_CRC;
    if (out) *out = h;
    return CART_OK;
}

const char *cart_status_str(cart_status_t s) {
    static const char *t[] = { "ok", "magic invalido", "versao nao suportada", "intervalo invalido", "CRC32 errado" };
    return s <= CART_BAD_CRC ? t[s] : "?";
}
