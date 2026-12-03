/* Camada de hardware para a PIXEL-1 (RP2040, Pico SDK). NÃO testada em hardware real. */
#include "hal_pico.h"
#include "board.h"
#include "cart.h"
#include "pico/stdlib.h"
#include "hardware/spi.h"
#include "hardware/gpio.h"
#include "hardware/pwm.h"
#include "hardware/clocks.h"
#include <string.h>

#define LCD_SPI spi0
#define CART_SPI spi1

static void lcd_cmd(uint8_t c) { gpio_put(PIN_LCD_DC, 0); gpio_put(PIN_LCD_CS, 0); spi_write_blocking(LCD_SPI, &c, 1); gpio_put(PIN_LCD_CS, 1); }
static void lcd_data(const uint8_t *d, size_t n) { gpio_put(PIN_LCD_DC, 1); gpio_put(PIN_LCD_CS, 0); spi_write_blocking(LCD_SPI, d, n); gpio_put(PIN_LCD_CS, 1); }
static void lcd_cmd1(uint8_t c, uint8_t a) { lcd_cmd(c); lcd_data(&a, 1); }

static void lcd_window(uint16_t x0, uint16_t y0, uint16_t x1, uint16_t y1) {
    uint8_t cx[4] = { x0 >> 8, x0, x1 >> 8, x1 }, ry[4] = { y0 >> 8, y0, y1 >> 8, y1 };
    lcd_cmd(0x2A); lcd_data(cx, 4);
    lcd_cmd(0x2B); lcd_data(ry, 4);
    lcd_cmd(0x2C);
}

static void lcd_init(void) {
    spi_init(LCD_SPI, 40 * 1000 * 1000);     /* sobe ate ~62 MHz depois de validar a cablagem */
    gpio_set_function(PIN_LCD_SCK, GPIO_FUNC_SPI);
    gpio_set_function(PIN_LCD_MOSI, GPIO_FUNC_SPI);
    gpio_init(PIN_LCD_CS); gpio_set_dir(PIN_LCD_CS, GPIO_OUT); gpio_put(PIN_LCD_CS, 1);
    gpio_init(PIN_LCD_DC); gpio_set_dir(PIN_LCD_DC, GPIO_OUT);
    gpio_init(PIN_LCD_RST); gpio_set_dir(PIN_LCD_RST, GPIO_OUT);
    gpio_put(PIN_LCD_RST, 0); sleep_ms(20); gpio_put(PIN_LCD_RST, 1); sleep_ms(120);
    lcd_cmd(0x01); sleep_ms(150);            /* software reset */
    lcd_cmd(0x11); sleep_ms(120);            /* sair de sleep */
    lcd_cmd1(0x3A, 0x55);                    /* RGB565 */
    lcd_cmd1(0x36, 0x60);                    /* paisagem; ajusta ao teu módulo */
    lcd_cmd(0x21);                           /* inversão (a maioria dos ST7789 precisa) */
    lcd_cmd(0x13); lcd_cmd(0x29); sleep_ms(20);
    /* limpa o ecrã */
    static uint8_t line[LCD_W * 2];
    memset(line, 0, sizeof line);
    lcd_window(0, 0, LCD_W - 1, LCD_H - 1);
    for (int y = 0; y < LCD_H; y++) lcd_data(line, sizeof line);
    /* retroiluminação por PWM (GP21 -> Q2) */
    gpio_set_function(PIN_LCD_BL, GPIO_FUNC_PWM);
    uint s = pwm_gpio_to_slice_num(PIN_LCD_BL);
    pwm_set_wrap(s, 255); pwm_set_gpio_level(PIN_LCD_BL, 180); pwm_set_enabled(s, true);
}

void lcd_present_chip8(const uint8_t *fb) {
    static uint8_t line[LCD_W * 2];
    const uint16_t on = 0xFFE0 /* amarelo */, off = 0x0000;
    lcd_window(0, 40, LCD_W - 1, 40 + 32 * 5 - 1);   /* 64x32 x5 = 320x160, centrado na vertical */
    for (int y = 0; y < 32; y++) {
        for (int x = 0; x < 64; x++) {
            uint16_t col = fb[y * 64 + x] ? on : off;
            for (int k = 0; k < 5; k++) { line[(x * 5 + k) * 2] = col >> 8; line[(x * 5 + k) * 2 + 1] = col; }
        }
        for (int k = 0; k < 5; k++) lcd_data(line, sizeof line);
    }
}

#define RGB565(r, g, b) ((uint16_t)((((r) & 0xF8) << 8) | (((g) & 0xFC) << 3) | ((b) >> 3)))
static const uint16_t PIX_PALETTE[16] = {
    RGB565(0, 0, 0), RGB565(255, 255, 255), RGB565(136, 0, 0), RGB565(170, 255, 238),
    RGB565(204, 68, 204), RGB565(0, 204, 85), RGB565(0, 0, 170), RGB565(238, 238, 119),
    RGB565(221, 136, 85), RGB565(102, 68, 0), RGB565(255, 119, 119), RGB565(51, 51, 51),
    RGB565(119, 119, 119), RGB565(170, 255, 102), RGB565(0, 136, 255), RGB565(187, 187, 187)
};

void lcd_present_pix32(const uint8_t *fb) {
    static uint8_t line[32 * 7 * 2];
    lcd_window(48, 8, 48 + 32 * 7 - 1, 8 + 32 * 7 - 1);   /* 224x224 centrado em 320x240 */
    for (int y = 0; y < 32; y++) {
        for (int x = 0; x < 32; x++) {
            uint16_t col = PIX_PALETTE[fb[y * 32 + x] & 0x0F];
            for (int k = 0; k < 7; k++) { line[(x * 7 + k) * 2] = col >> 8; line[(x * 7 + k) * 2 + 1] = col; }
        }
        for (int k = 0; k < 7; k++) lcd_data(line, sizeof line);
    }
}

static const uint8_t BTN_PINS[8] = { PIN_BTN_UP, PIN_BTN_DOWN, PIN_BTN_LEFT, PIN_BTN_RIGHT, PIN_BTN_A, PIN_BTN_B, PIN_BTN_START, PIN_BTN_SELECT };
uint16_t buttons_read(void) {
    uint16_t m = 0;
    for (int i = 0; i < 8; i++) if (!gpio_get(BTN_PINS[i])) m |= 1u << i;   /* ativo a baixo */
    return m;
}

void audio_beep(int on) {
    uint s = pwm_gpio_to_slice_num(PIN_AUDIO_PWM);
    if (on) {
        pwm_set_wrap(s, 999);
        pwm_set_clkdiv(s, (float)clock_get_hz(clk_sys) / (440.0f * 1000.0f));
        pwm_set_gpio_level(PIN_AUDIO_PWM, 500);
        gpio_put(PIN_AMP_SD, 1);
    } else { pwm_set_gpio_level(PIN_AUDIO_PWM, 0); gpio_put(PIN_AMP_SD, 0); }
}

int cart_present(void) { return !gpio_get(PIN_CART_DET); }

static void flash_read(uint32_t addr, uint8_t *dst, size_t n) {
    uint8_t cmd[4] = { 0x03, addr >> 16, addr >> 8, addr };   /* READ DATA */
    gpio_put(PIN_CART_CS_ROM, 0);
    spi_write_blocking(CART_SPI, cmd, 4);
    spi_read_blocking(CART_SPI, 0x00, dst, n);
    gpio_put(PIN_CART_CS_ROM, 1);
}

size_t cart_read_image(uint8_t *buf, size_t max) {
    if (max < CART_HDR_SIZE) return 0;
    flash_read(0, buf, CART_HDR_SIZE);
    cart_header_t h; memcpy(&h, buf, sizeof h);
    if (memcmp(h.magic, CART_MAGIC, 4) != 0 || h.size > max || h.size < CART_HDR_SIZE) return 0;
    flash_read(CART_HDR_SIZE, buf + CART_HDR_SIZE, h.size - CART_HDR_SIZE);
    return h.size;
}

void hal_init(void) {
    stdio_init_all();
    for (int i = 0; i < 8; i++) { gpio_init(BTN_PINS[i]); gpio_set_dir(BTN_PINS[i], GPIO_IN); gpio_pull_up(BTN_PINS[i]); }
    gpio_init(PIN_CART_DET); gpio_set_dir(PIN_CART_DET, GPIO_IN); gpio_pull_up(PIN_CART_DET);
    spi_init(CART_SPI, 10 * 1000 * 1000);
    gpio_set_function(PIN_CART_SCK, GPIO_FUNC_SPI); gpio_set_function(PIN_CART_MOSI, GPIO_FUNC_SPI); gpio_set_function(PIN_CART_MISO, GPIO_FUNC_SPI);
    gpio_init(PIN_CART_CS_ROM); gpio_set_dir(PIN_CART_CS_ROM, GPIO_OUT); gpio_put(PIN_CART_CS_ROM, 1);
    gpio_init(PIN_CART_CS_SAVE); gpio_set_dir(PIN_CART_CS_SAVE, GPIO_OUT); gpio_put(PIN_CART_CS_SAVE, 1);
    gpio_init(PIN_AMP_SD); gpio_set_dir(PIN_AMP_SD, GPIO_OUT); gpio_put(PIN_AMP_SD, 0);
    gpio_set_function(PIN_AUDIO_PWM, GPIO_FUNC_PWM);
    gpio_init(PIN_LED_STATUS); gpio_set_dir(PIN_LED_STATUS, GPIO_OUT);
    lcd_init();
}
