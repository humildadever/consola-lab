/* Biblioteca de componentes */
window.COMPONENTS = [
  // Passivos
  { n: 'Resistência', cat: 'Passivos', pkg: '0603 / 0805 / THT', v: '1 Ω – 10 MΩ', d: 'Limita corrente, divisores de tensão, pull‑ups. Lê o código de cores ou o código SMD de 3/4 dígitos.', use: 'Pull‑ups de botões (10 kΩ), LEDs (150–470 Ω), USB (27 Ω), CC do USB‑C (5,1 kΩ).', ico: 'res' },
  { n: 'Condensador cerâmico MLCC', cat: 'Passivos', pkg: '0402 / 0603 / 0805', v: '1 pF – 47 µF', d: 'Desacoplamento e filtragem. X7R/X5R para desacoplar, C0G para cristais. Perde capacidade com tensão DC.', use: '100 nF em cada VDD; 10 µF na entrada/saída dos reguladores.', ico: 'cap' },
  { n: 'Condensador eletrolítico', cat: 'Passivos', pkg: 'Radial / SMD lata', v: '1 µF – 10 mF', d: 'Grande capacidade, polarizado. Reservatório de energia para picos.', use: 'Entrada de alimentação, amplificador de áudio.', ico: 'ecap' },
  { n: 'Indutor de potência', cat: 'Passivos', pkg: '3×3 / 4×4 mm blindado', v: '1 – 22 µH', d: 'Guarda energia no campo magnético. Escolhe Isat acima da corrente de pico.', use: 'Regulador buck‑boost (ex.: 1,5 µH com TPS63020).', ico: 'ind' },
  { n: 'Ferrite bead', cat: 'Passivos', pkg: '0603 / 0805', v: '120 – 600 Ω @100 MHz', d: 'Bloqueia ruído de alta frequência sem afetar DC.', use: 'Separar alimentação do amplificador de áudio e do ADC.', ico: 'res' },
  { n: 'Cristal 12 MHz', cat: 'Passivos', pkg: '3225 (3,2×2,5 mm)', v: '12 MHz, CL 10–20 pF', d: 'Referência de relógio. Precisa de dois condensadores de carga conforme o CL.', use: 'Relógio do RP2040 (obrigatório para USB).', ico: 'xtal' },
  { n: 'Fusível rearmável (PTC)', cat: 'Passivos', pkg: '0805 / 1206', v: '0,2 – 2 A', d: 'Abre em sobrecorrente e volta a fechar quando arrefece.', use: 'Proteção do VBUS e da alimentação do cartucho.', ico: 'res' },
  // Semicondutores
  { n: 'LED', cat: 'Semicondutores', pkg: '0603 / 0805 / 3 mm', v: 'Vf 1,8–3,2 V', d: 'Díodo emissor de luz. Precisa sempre de resistência série.', use: 'Indicadores de alimentação, carga e cartucho.', ico: 'led' },
  { n: 'Díodo Schottky SS14 / BAT54', cat: 'Semicondutores', pkg: 'SMA / SOT‑23', v: 'Vf ~0,3–0,5 V', d: 'Queda de tensão baixa, rápido.', use: 'Power path (VBUS → VSYS), proteção contra inversão.', ico: 'diode' },
  { n: 'USBLC6‑2SC6', cat: 'Semicondutores', pkg: 'SOT‑23‑6', v: '5 V, ±8 kV contacto', d: 'Proteção ESD de baixa capacidade para linhas de dados.', use: 'D+/D− do USB, linhas do cartucho e comandos.', ico: 'ic6' },
  { n: 'MOSFET N AO3400', cat: 'Semicondutores', pkg: 'SOT‑23', v: '30 V, 5,7 A, Vgs(th) ≤ 1,45 V', d: 'Interruptor low‑side controlado por GPIO de 3,3 V.', use: 'Retroiluminação do ecrã, motor de vibração.', ico: 'fet' },
  { n: 'MOSFET P AO3401', cat: 'Semicondutores', pkg: 'SOT‑23', v: '−30 V, −4 A', d: 'Interruptor high‑side; conduz quando a gate está abaixo da source.', use: 'Power path, interruptor de alimentação suave.', ico: 'fet' },
  // Alimentação
  { n: 'AP2112K‑3.3', cat: 'Alimentação', pkg: 'SOT‑23‑5', v: '600 mA, dropout ~250 mV', d: 'Regulador linear (LDO) simples e silencioso com pino de enable.', use: 'Gerar 3V3 a partir da bateria/USB.', ico: 'ic5' },
  { n: 'TPS63020', cat: 'Alimentação', pkg: 'VSON‑14 3×4 mm', v: 'Vin 1,8–5,5 V, até ~3 A de comutação', d: 'Buck‑boost de alta eficiência: mantém 3,3 V mesmo com bateria a 3,0 V.', use: 'Aproveitar toda a bateria (versão "pro").', ico: 'qfn' },
  { n: 'MCP73831', cat: 'Alimentação', pkg: 'SOT‑23‑5', v: 'até 500 mA, 4,2 V', d: 'Carregador linear de uma célula Li‑ion/LiPo. I = 1000 V / RPROG.', use: 'Carregar a bateria pelo USB.', ico: 'ic5' },
  { n: 'BQ24074', cat: 'Alimentação', pkg: 'VQFN‑16', v: 'até 1,5 A', d: 'Carregador com power path integrado e gestão térmica.', use: 'Alternativa profissional ao MCP73831 + MOSFET.', ico: 'qfn' },
  { n: 'Bateria LiPo 1S', cat: 'Alimentação', pkg: 'Bolsa + JST‑PH 2,0', v: '3,7 V nom., 1000–2000 mAh', d: 'Usa sempre versões com proteção (PCM). Confirma a polaridade do conector.', use: 'Alimentação portátil.', ico: 'bat' },
  // MCU e memória
  { n: 'RP2040', cat: 'MCU e memória', pkg: 'QFN‑56 7×7 mm', v: '2× M0+ 133 MHz, 264 KB SRAM', d: 'PIO, DMA, USB 1.1, 30 GPIO, 4 ADC. Flash externa QSPI.', use: 'Cérebro da PIXEL‑1.', ico: 'qfn' },
  { n: 'RP2350', cat: 'MCU e memória', pkg: 'QFN‑60 / QFN‑80', v: '2× M33 ou RISC‑V 150 MHz, 520 KB', d: 'Sucessor do RP2040 com FPU, segurança, HSTX para DVI e suporte a PSRAM.', use: 'Versão "pro" com mais gráficos.', ico: 'qfn' },
  { n: 'ESP32‑S3 (módulo WROOM)', cat: 'MCU e memória', pkg: 'Módulo 18×25 mm', v: '2× LX7 240 MHz, Wi‑Fi + BLE', d: 'Módulo certificado com antena; PSRAM opcional.', use: 'Consola com multijogador e comandos Bluetooth.', ico: 'mod' },
  { n: 'W25Q128JV', cat: 'MCU e memória', pkg: 'SOIC‑8 / WSON‑8', v: '16 MB, SPI/QSPI 133 MHz', d: 'Flash NOR serial. Setores de 4 KB, JEDEC ID EF 40 18.', use: 'Firmware do RP2040 e ROM dos cartuchos.', ico: 'soic' },
  { n: 'FM25V02A / MB85RC256V (FRAM)', cat: 'MCU e memória', pkg: 'SOIC‑8', v: '32 KB, SPI / I2C', d: 'Memória não volátil rápida, ~10¹² escritas, sem pilha.', use: 'Saves dentro do cartucho.', ico: 'soic' },
  { n: '24LC256 (EEPROM)', cat: 'MCU e memória', pkg: 'SOIC‑8', v: '32 KB, I2C 400 kHz', d: 'Barata, ~1 M ciclos, escrita por páginas de 64 bytes.', use: 'Saves e definições.', ico: 'soic' },
  { n: '62256 SRAM', cat: 'MCU e memória', pkg: 'DIP‑28 / SOP‑28', v: '32 KB paralela', d: 'RAM estática clássica com barramento paralelo de 8 bits.', use: 'RAM de consolas 6502/Z80 e saves com pilha.', ico: 'dip' },
  { n: 'W65C02S', cat: 'MCU e memória', pkg: 'DIP‑40 / PLCC‑44', v: '8 bits, até 14 MHz', d: '6502 CMOS moderno, ainda fabricado pela WDC.', use: 'Consola retro "a sério".', ico: 'dip' },
  // Lógica
  { n: '74HC165 / CD4021', cat: 'Lógica', pkg: 'SOIC‑16 / DIP‑16', v: '2–6 V', d: 'Shift register paralelo→série de 8 bits.', use: 'Comando estilo NES: 8 botões em 3 fios.', ico: 'soic' },
  { n: '74HC595', cat: 'Lógica', pkg: 'SOIC‑16', v: '2–6 V', d: 'Shift register série→paralelo com latch de saída.', use: 'LEDs, expansão de saídas.', ico: 'soic' },
  { n: '74HC138', cat: 'Lógica', pkg: 'SOIC‑16', v: '2–6 V', d: 'Descodificador 3‑para‑8 linhas, saídas ativas a baixo.', use: 'Descodificação de endereços em cartuchos e consolas retro.', ico: 'soic' },
  { n: '74LVC245 / TXS0108E', cat: 'Lógica', pkg: 'TSSOP‑20', v: '1,65–5,5 V', d: 'Buffer/conversor de nível entre 3,3 V e 5 V.', use: 'Ligar cartuchos e comandos de 5 V ao RP2040.', ico: 'soic' },
  // Periféricos
  { n: 'Ecrã ST7789 2,0–2,4"', cat: 'Periféricos', pkg: 'Módulo / FPC', v: '240×240 ou 320×240, SPI até 62,5 MHz (V2/V3); o ST7789V original ~15 MHz', d: 'IPS com controlador e RAM interna. RGB565.', use: 'Ecrã da PIXEL‑1.', ico: 'lcd' },
  { n: 'ILI9341 2,4–2,8"', cat: 'Periféricos', pkg: 'Módulo', v: '320×240, SPI ou paralelo 8080', d: 'TFT clássico e muito documentado.', use: 'Alternativa ao ST7789.', ico: 'lcd' },
  { n: 'SSD1306 OLED', cat: 'Periféricos', pkg: 'Módulo 0,96"', v: '128×64 mono, I2C/SPI', d: '1 bpp, contraste excelente, baixíssimo consumo.', use: 'Consolas minimalistas tipo Arduboy.', ico: 'lcd' },
  { n: 'PAM8302A', cat: 'Periféricos', pkg: 'MSOP‑8 / SO‑8', v: '2,5 W classe D mono', d: 'Amplificador de entrada analógica com shutdown.', use: 'Áudio por PWM.', ico: 'soic' },
  { n: 'MAX98357A', cat: 'Periféricos', pkg: 'TQFN‑16', v: 'I2S → 3,2 W classe D', d: 'DAC + amplificador num só chip. Sem filtro de saída.', use: 'Áudio de alta qualidade.', ico: 'qfn' },
  { n: 'Altifalante 8 Ω', cat: 'Periféricos', pkg: '15–28 mm', v: '0,5–1 W', d: 'Precisa de caixa acústica fechada para ter graves.', use: 'Saída de som.', ico: 'spk' },
  { n: 'Motor de vibração ERM', cat: 'Periféricos', pkg: 'Moeda 10 mm', v: '3 V, ~80 mA', d: 'Motor com massa excêntrica. Díodo de roda livre obrigatório.', use: 'Feedback háptico.', ico: 'spk' },
  // Mecânicos
  { n: 'Tact switch 6×6 / 4×4', cat: 'Mecânicos', pkg: 'THT / SMD', v: '50 mA, 12 V', d: 'Botão de pressão com clique.', use: 'START, SELECT, RESET, BOOTSEL.', ico: 'sw' },
  { n: 'Membrana de silicone', cat: 'Mecânicos', pkg: 'Personalizada', v: '—', d: 'Botões com pad de carbono sobre pads interdigitados da PCB.', use: 'Cruz direcional e botões A/B confortáveis.', ico: 'sw' },
  { n: 'Conector USB‑C 16 pinos', cat: 'Mecânicos', pkg: 'SMD + THT de fixação', v: 'USB 2.0 + alimentação', d: 'Precisa de 5,1 kΩ em CC1 e CC2 para GND.', use: 'Carregar e programar.', ico: 'usb' },
  { n: 'Conector de borda (slot)', cat: 'Mecânicos', pkg: '2×N, passo 2,54/2,0/1,27 mm', v: 'PCB 1,2–1,6 mm', d: 'Recebe os dedos de ouro do cartucho. Escolhe-o antes de desenhar o cartucho.', use: 'Slot do cartucho.', ico: 'edge' },
  { n: 'JST‑PH 2,0 mm', cat: 'Mecânicos', pkg: '2 pinos', v: '2 A', d: 'Conector padrão de baterias LiPo pequenas. Polaridade não padronizada.', use: 'Bateria.', ico: 'usb' },
  { n: 'Interruptor deslizante', cat: 'Mecânicos', pkg: 'SMD SS12D', v: '0,3 A', d: 'Liga/desliga. Para correntes maiores, usa-o para controlar um MOSFET.', use: 'ON/OFF.', ico: 'sw' }
];
