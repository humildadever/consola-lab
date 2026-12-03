#ifndef HAL_PICO_H
#define HAL_PICO_H
#include <stdint.h>
#include <stddef.h>
void hal_init(void);
void lcd_present_chip8(const uint8_t *fb64x32);   /* escala x5 e envia */
uint16_t buttons_read(void);                       /* bit n = botão n premido (ver BTN_*) */
void audio_beep(int on);
int  cart_present(void);                           /* 1 se CART_DET = 0 */
size_t cart_read_image(uint8_t *buf, size_t max);  /* lê cabeçalho + dados da flash do cartucho */
enum { BTN_UP, BTN_DOWN, BTN_LEFT, BTN_RIGHT, BTN_A, BTN_B, BTN_START, BTN_SELECT };
#endif
