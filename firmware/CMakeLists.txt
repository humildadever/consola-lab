cmake_minimum_required(VERSION 3.13)
# 1) Copia o ficheiro de importação do SDK:  cp $PICO_SDK_PATH/external/pico_sdk_import.cmake .
include(pico_sdk_import.cmake)
project(pixel1 C CXX ASM)
set(CMAKE_C_STANDARD 11)
pico_sdk_init()

# Se a tua placa tem a flash W25Q128 (16 MB) em vez da do Pico (2 MB):
# add_compile_definitions(PICO_FLASH_SIZE_BYTES=16777216)

add_executable(pixel1 src/main.c src/hal_pico.c src/chip8.c src/m6502.c src/pix6502.c src/cart.c)
target_include_directories(pixel1 PRIVATE src)
target_link_libraries(pixel1 pico_stdlib hardware_spi hardware_pwm hardware_gpio hardware_clocks)
pico_enable_stdio_usb(pixel1 1)     # printf pela porta USB
pico_enable_stdio_uart(pixel1 0)
pico_add_extra_outputs(pixel1)      # gera pixel1.uf2
