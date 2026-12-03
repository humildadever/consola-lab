/* Nível 2 — Intermédio */
M({
  id: 'logica', level: 2, title: 'Lógica digital', time: '30 min',
  summary: 'Binário, hexadecimal, portas lógicas, níveis de tensão e pull‑ups.',
  objectives: ['Converter entre binário, decimal e hex', 'Usar portas lógicas', 'Compatibilizar 3,3 V e 5 V'],
  body: `
<h2>Bits, bytes e hexadecimal</h2>
<p>Um bit é 0 ou 1 (0 V ou 3,3 V). Oito bits formam um byte (0–255). O hexadecimal agrupa 4 bits num dígito (0–F), por isso um byte são sempre 2 dígitos hex: <code>0b1010_0101 = 0xA5 = 165</code>.</p>
<div data-tool="bin"></div>
<h2>Portas lógicas</h2>
<p>Todos os CPUs são feitos de milhares de milhões destas portas. Experimenta:</p>
<div data-tool="gates"></div>
<h2>Níveis lógicos</h2>
<div class="tbl-wrap"><table>
<tr><th>Família</th><th>VCC</th><th>"0" se abaixo de</th><th>"1" se acima de</th></tr>
<tr><td>CMOS 5 V (74HC)</td><td>5 V</td><td>1,5 V</td><td>3,5 V</td></tr>
<tr><td>TTL 5 V (74LS/74HCT)</td><td>5 V</td><td>0,8 V</td><td>2,0 V</td></tr>
<tr><td>LVCMOS 3,3 V (RP2040, STM32)</td><td>3,3 V</td><td>~0,8 V</td><td>~2,0 V</td></tr>
</table></div>
<div class="callout bad"><b class="t">Perigo 5 V</b><p>O RP2040 <b>não tolera 5 V</b> nos GPIO. Se ligares um comando original de NES (5 V) ou um cartucho retro, usa um conversor de nível (74LVC245, TXS0108E) ou alimenta o periférico a 3,3 V se ele o suportar (o 4021 em versão CD4021/74HC4021 funciona a 3,3 V).</p></div>
<h2>Pull‑up e pull‑down</h2>
<div data-diagram="pullup"></div>
<p>Um pino de entrada desligado "flutua" e lê valores aleatórios. Uma resistência de pull‑up (ex.: 10 kΩ para 3V3) mantém-no em 1 até o botão o ligar à massa. É assim que quase todos os botões de consola funcionam: <b>ativos a baixo</b> (premido = 0).</p>
<pre><code><span class="c">// RP2040 tem pull-ups internos (~50 kΩ)</span>
gpio_init(<span class="n">BTN_A</span>);
gpio_set_dir(<span class="n">BTN_A</span>, GPIO_IN);
gpio_pull_up(<span class="n">BTN_A</span>);
<span class="k">bool</span> premido = !gpio_get(<span class="n">BTN_A</span>);  <span class="c">// ativo a baixo</span></code></pre>
<h2>Blocos lógicos que vais usar</h2>
<ul>
<li><b>Shift register paralelo→série</b> (74HC165 / 4021): lê 8 botões com 3 fios — o coração do comando NES.</li>
<li><b>Shift register série→paralelo</b> (74HC595): controla 8 LEDs com 3 fios.</li>
<li><b>Descodificador 3‑para‑8</b> (74HC138): seleciona chips pelo endereço — usado em cartuchos e consolas retro.</li>
<li><b>Latch</b> (74HC573) e <b>buffer</b> (74HC245): separam e seguram barramentos.</li>
</ul>`,
  quiz: [
    { q: 'Quanto é 0x3F em decimal?', o: ['36', '63', '48', '255'], a: 1, e: '3×16 + 15 = 63.' },
    { q: 'Porque se usa uma resistência de pull‑up num botão?', o: ['Para o botão brilhar', 'Para o pino ter um nível definido quando o botão não está premido', 'Para poupar bateria', 'Para fazer debounce'], a: 1, e: 'Sem pull‑up a entrada flutua e lê ruído.' },
    { q: 'Podes ligar diretamente um sinal de 5 V a um GPIO do RP2040?', o: ['Sim, sempre', 'Não, precisa de conversão de nível', 'Só com o pull‑up ligado', 'Só em entradas analógicas'], a: 1, e: 'Os GPIO do RP2040 têm limite de 3,3 V (+0,3 V).' }
  ]
});

M({
  id: 'mcu', level: 2, title: 'Microcontroladores', time: '35 min',
  summary: 'Escolher o cérebro da consola e escrever o primeiro programa.',
  objectives: ['Comparar RP2040, RP2350, ESP32‑S3 e STM32', 'Configurar o ambiente de desenvolvimento', 'Fazer o primeiro "blink" e ler um botão'],
  body: `
<h2>Qual escolher?</h2>
<div class="tbl-wrap"><table>
<tr><th>Chip</th><th>CPU</th><th>RAM</th><th>Pontos fortes</th><th>Para consolas</th></tr>
<tr><td><b>RP2040</b></td><td>2× Cortex‑M0+ 133 MHz</td><td>264 KB</td><td>PIO (periféricos programáveis), DMA, barato, documentação excelente</td><td>Excelente: Thumby, PicoSystem e vários emuladores de NES/Game Boy</td></tr>
<tr><td><b>RP2350</b></td><td>2× Cortex‑M33 150 MHz (com FPU) ou RISC‑V</td><td>520 KB</td><td>Sucessor do RP2040, mais RAM, suporta PSRAM</td><td>Excelente, mais folga para gráficos</td></tr>
<tr><td><b>ESP32‑S3</b></td><td>2× Xtensa LX7 240 MHz</td><td>512 KB + PSRAM</td><td>Wi‑Fi, Bluetooth LE, USB nativo</td><td>Muito bom para multijogador e comandos Bluetooth</td></tr>
<tr><td><b>STM32F4/H7</b></td><td>Cortex‑M4/M7 até 480 MHz</td><td>até 1 MB</td><td>Muita performance, periférico de LCD (LTDC) em alguns modelos</td><td>Avançado (Game & Watch da Nintendo usa um STM32H7)</td></tr>
<tr><td><b>ATmega328P</b></td><td>AVR 8 bits 16 MHz</td><td>2 KB</td><td>Arduino Uno, simples</td><td>Só jogos muito simples (Arduboy usa o ATmega32U4)</td></tr>
</table></div>
<p>Neste curso usamos o <b>RP2040</b>: barato, fácil de soldar (QFN‑56 com 0,4 mm de passo — com fluxo e ar quente vai bem), e o seu PIO permite gerar VGA, ler comandos e falar com cartuchos com timing exato.</p>
<h2>Anatomia mínima do RP2040</h2>
<div data-diagram="rp2040"></div>
<ul>
<li><b>Alimentação:</b> IOVDD e ADC_AVDD a 3,3 V; DVDD (núcleo) a 1,1 V gerado pelo regulador interno (VREG_VIN ← 3,3 V; VREG_VOUT → DVDD).</li>
<li><b>Flash externa QSPI:</b> o RP2040 não tem flash interna. Usa uma W25Q16JV (2 MB) ou W25Q128 (16 MB).</li>
<li><b>Cristal de 12 MHz</b> + condensadores de carga.</li>
<li><b>Botões BOOTSEL e RUN</b>: BOOTSEL premido no arranque transforma o chip numa pen USB para copiar o firmware (.uf2).</li>
<li><b>USB:</b> D+/D− com resistências série de 27 Ω.</li>
</ul>
<div class="callout"><b class="t">Dica</b><p>Começa com um <b>Raspberry Pi Pico</b> (placa pronta) numa breadboard. Só desenhas a tua PCB com o RP2040 "nu" depois de o protótipo funcionar. Copia o circuito do documento oficial "Hardware design with RP2040".</p></div>
<h2>Ambiente de desenvolvimento</h2>
<ol class="steps">
<li>Instala o VS Code + extensão oficial "Raspberry Pi Pico" (instala o Pico SDK, CMake e a toolchain ARM).</li>
<li>Cria um projeto novo em C/C++.</li>
<li>Compila → gera <code>.uf2</code>. Segura BOOTSEL, liga o USB, arrasta o ficheiro.</li>
<li>Alternativas: Arduino IDE (core "arduino‑pico") ou MicroPython/CircuitPython para protótipos rápidos.</li>
</ol>
<h2>Primeiro programa: blink + botão</h2>
<pre><code><span class="k">#include</span> <span class="s">"pico/stdlib.h"</span>
<span class="k">#define</span> LED   <span class="n">25</span>   <span class="c">// LED da placa Pico</span>
<span class="k">#define</span> BTN_A <span class="n">2</span>

<span class="k">int</span> main() {
    stdio_init_all();
    gpio_init(LED);   gpio_set_dir(LED, GPIO_OUT);
    gpio_init(BTN_A); gpio_set_dir(BTN_A, GPIO_IN); gpio_pull_up(BTN_A);

    <span class="k">while</span> (<span class="k">true</span>) {
        <span class="k">bool</span> a = !gpio_get(BTN_A);
        gpio_put(LED, a);          <span class="c">// LED acende com o botão</span>
        <span class="k">if</span> (a) printf(<span class="s">"A premido\\n"</span>);
        sleep_ms(<span class="n">10</span>);
    }
}</code></pre>
<h2>Conceitos que vais usar a seguir</h2>
<ul>
<li><b>Interrupções:</b> o CPU reage a um evento (botão, fim de transferência) sem estar sempre a perguntar.</li>
<li><b>DMA:</b> copia dados (ex.: framebuffer → ecrã) sem ocupar o CPU. Crucial para 60 FPS.</li>
<li><b>Timers e PWM:</b> geram sinais periódicos — áudio, brilho do ecrã.</li>
<li><b>Dois núcleos:</b> núcleo 0 corre o jogo, núcleo 1 trata do vídeo e do áudio.</li>
</ul>`,
  quiz: [
    { q: 'Onde fica o programa (firmware) num RP2040?', o: ['Na flash interna', 'Numa flash QSPI externa', 'Na RAM apenas', 'No cristal'], a: 1, e: 'O RP2040 não tem flash interna; executa a partir de uma W25Qxx externa (XIP).' },
    { q: 'O que faz o botão BOOTSEL?', o: ['Desliga a consola', 'Entra no modo de programação por USB (pen drive)', 'Reinicia o ecrã', 'Muda de jogo'], a: 1, e: 'Com BOOTSEL premido no arranque, o RP2040 aparece como um disco USB.' },
    { q: 'Qual a vantagem de usar DMA para o ecrã?', o: ['Gasta mais energia', 'Liberta o CPU enquanto os dados são enviados', 'Aumenta a resolução', 'Nenhuma'], a: 1, e: 'O CPU pode calcular o próximo frame enquanto o DMA envia o atual.' }
  ]
});

M({
  id: 'protocolos', level: 2, title: 'Protocolos de comunicação', time: '30 min',
  summary: 'UART, I2C, SPI e barramentos paralelos — como os chips falam.',
  objectives: ['Escolher o protocolo certo para cada periférico', 'Ler um diagrama temporal', 'Depurar com o analisador lógico'],
  body: `
<div class="tbl-wrap"><table>
<tr><th>Protocolo</th><th>Fios</th><th>Velocidade típica</th><th>Uso na consola</th></tr>
<tr><td>UART</td><td>TX, RX (+GND)</td><td>115 200 bit/s – 3 Mbit/s</td><td>Consola de debug (printf), ligação entre duas consolas (multijogador)</td></tr>
<tr><td>I2C</td><td>SDA, SCL (com pull‑ups 2,2–4,7 kΩ)</td><td>100 kHz / 400 kHz / 1 MHz</td><td>EEPROM de saves, acelerómetro, RTC, carregador inteligente</td></tr>
<tr><td>SPI</td><td>SCK, MOSI, MISO, CS (um por dispositivo)</td><td>1 – 62,5 MHz</td><td>Ecrã, flash do cartucho, cartão microSD</td></tr>
<tr><td>QSPI</td><td>SCK, CS, IO0–IO3</td><td>até 133 MHz</td><td>Flash do firmware do RP2040</td></tr>
<tr><td>I2S</td><td>BCLK, LRCLK, DATA</td><td>Áudio 44,1/48 kHz</td><td>DAC/amplificador de áudio (MAX98357A)</td></tr>
<tr><td>Paralelo</td><td>8–16 dados + endereços + controlo</td><td>Depende do chip</td><td>Cartuchos retro, ecrãs 8080</td></tr>
</table></div>
<h2>SPI em detalhe</h2>
<p>O protocolo mais importante da tua consola. O mestre (MCU) gera o relógio; em cada flanco, envia um bit em MOSI e recebe outro em MISO. CS ativo a baixo seleciona o dispositivo.</p>
<figure>
<svg viewBox="0 0 640 200" width="640" role="img" aria-label="Diagrama temporal SPI">
  <g class="svg-m"><text x="10" y="38">CS</text><text x="10" y="88">SCK</text><text x="10" y="138">MOSI</text><text x="10" y="180">bit</text></g>
  <path d="M60 25 H100 V45 H580 V25 H620" class="svg-cu"/>
  <path d="M60 95 H120 ${Array.from({length:8},(_,i)=>`V75 H${150+i*55} V95 H${177+i*55}`).join(' ')} H620" class="svg-cu" style="stroke:var(--gold)"/>
  ${[1,0,1,0,0,1,0,1].map((b,i)=>`<path d="M${108+i*55} ${b?125:145} H${163+i*55}" class="svg-cu" style="stroke:var(--info)"/><text class="svg-t" x="${135+i*55}" y="180" text-anchor="middle">${b}</text>`).join('')}
</svg>
<figcaption>FIG 9.1 — SPI modo 0: o dispositivo lê MOSI no flanco ascendente de SCK. Byte enviado: 0xA5 (MSB primeiro).</figcaption>
</figure>
<pre><code><span class="c">// Ler o ID de uma flash SPI W25Q (comando 0x9F → JEDEC ID)</span>
<span class="k">uint8_t</span> cmd = <span class="n">0x9F</span>, id[<span class="n">3</span>];
gpio_put(PIN_CS, <span class="n">0</span>);
spi_write_blocking(spi0, &cmd, <span class="n">1</span>);
spi_read_blocking(spi0, <span class="n">0x00</span>, id, <span class="n">3</span>);
gpio_put(PIN_CS, <span class="n">1</span>);
<span class="c">// Winbond W25Q128JV responde EF 40 18</span></code></pre>
<h2>I2C em detalhe</h2>
<p>Dois fios partilhados por até ~100 dispositivos, cada um com um endereço de 7 bits. Linhas em <b>open‑drain</b>: precisam de pull‑ups. Uma EEPROM 24LC256 (32 KB) no endereço <code>0x50</code> é perfeita para saves.</p>
<div class="callout"><b class="t">Depurar</b><p>Quando algo não comunica: (1) confirma GND comum; (2) confirma alimentação do periférico; (3) liga o analisador lógico e usa o descodificador de protocolo no PulseView; (4) confirma o modo SPI (CPOL/CPHA) e a ordem dos bits na ficha técnica.</p></div>`,
  quiz: [
    { q: 'Que protocolo usarias para enviar um framebuffer rápido para um ecrã ST7789?', o: ['I2C a 100 kHz', 'UART', 'SPI a dezenas de MHz', 'One‑wire'], a: 2, e: 'Um frame de 320×240 em RGB565 tem 153 600 bytes — precisa da velocidade do SPI.' },
    { q: 'O que é obrigatório num barramento I2C?', o: ['Resistências de pull‑up em SDA e SCL', 'Um cristal externo', 'Um CS por dispositivo', 'Cabo blindado'], a: 0, e: 'As linhas são open‑drain: sem pull‑ups nunca ficam em "1".' },
    { q: 'No SPI, como se escolhe com que dispositivo falar?', o: ['Por endereço de 7 bits', 'Pelo pino CS desse dispositivo', 'Pela velocidade', 'Pelo MISO'], a: 1, e: 'Cada dispositivo tem o seu Chip Select.' }
  ]
});

M({
  id: 'comandos', level: 2, title: 'Comandos (controllers)', time: '40 min',
  summary: 'Botões, debounce, matrizes, comando NES com shift register, analógicos, USB e Bluetooth.',
  objectives: ['Ler botões de forma fiável', 'Implementar o protocolo do comando NES', 'Desenhar a PCB de um comando'],
  body: `
<h2>Do botão ao bit</h2>
<p>Existem três tipos de botões comuns em consolas:</p>
<ul>
<li><b>Tácteis (tact switch)</b> 6×6 mm ou SMD 4×4 mm: baratos, clique definido. Ótimos para START/SELECT.</li>
<li><b>Membrana de silicone com pad de carbono</b>: o que está nos comandos da Nintendo/Sony. Na PCB desenhas um padrão de <b>dedos interdigitados</b> (dois "pentes" de cobre entrelaçados, com acabamento ENIG ou carbono); o pad condutor do silicone fecha o contacto. Silencioso e confortável.</li>
<li><b>Micro‑switches</b>: arcade, clique forte.</li>
</ul>
<h3>Debounce</h3>
<p>Um contacto mecânico "salta" durante 1–10 ms ao ser premido, gerando vários impulsos. Soluções:</p>
<ul>
<li><b>Software</b> (preferido): ler os botões uma vez por frame (16 ms) já filtra quase tudo. Ou exigir N leituras iguais consecutivas.</li>
<li><b>Hardware</b>: filtro RC (10 kΩ + 100 nF) + entrada Schmitt trigger (o RP2040 tem Schmitt nas entradas).</li>
</ul>
<h2>O comando NES: 8 botões, 3 fios</h2>
<div data-diagram="nes"></div>
<p>O comando original tem um único chip: o <b>4021</b>, um shift register paralelo→série de 8 bits. A consola envia um impulso em <b>LATCH</b> para "fotografar" os 8 botões, e depois lê um bit por cada impulso de <b>CLOCK</b> no fio <b>DATA</b>. A ordem é: A, B, Select, Start, Cima, Baixo, Esquerda, Direita. Os botões são ativos a baixo (premido = 0).</p>
<div data-tool="nespad"></div>
<pre><code><span class="c">// Ler um comando NES/SNES (bit-bang). Funciona a 3,3 V com um 74HC165/CD4021.</span>
<span class="k">uint8_t</span> read_pad(<span class="k">void</span>) {
    <span class="k">uint8_t</span> state = <span class="n">0</span>;
    gpio_put(PAD_LATCH, <span class="n">1</span>); sleep_us(<span class="n">12</span>);
    gpio_put(PAD_LATCH, <span class="n">0</span>); sleep_us(<span class="n">6</span>);
    <span class="k">for</span> (<span class="k">int</span> i = <span class="n">0</span>; i < <span class="n">8</span>; i++) {
        <span class="k">if</span> (!gpio_get(PAD_DATA)) state |= (<span class="n">1</span> << i);  <span class="c">// ativo a baixo</span>
        gpio_put(PAD_CLK, <span class="n">1</span>); sleep_us(<span class="n">6</span>);
        gpio_put(PAD_CLK, <span class="n">0</span>); sleep_us(<span class="n">6</span>);
    }
    <span class="k">return</span> state;  <span class="c">// bit0=A, bit1=B, bit2=Select, bit3=Start, bit4..7=Cima,Baixo,Esq,Dir</span>
}</code></pre>
<p>O comando de SNES usa exatamente o mesmo protocolo mas com 16 impulsos (12 botões + 4 bits a 1).</p>
<h3>Pinout do conector NES</h3>
<div class="tbl-wrap"><table>
<tr><th>Fio</th><th>Sinal</th><th>Direção</th></tr>
<tr><td>1</td><td>GND</td><td>—</td></tr><tr><td>2</td><td>CLOCK</td><td>Consola → comando</td></tr><tr><td>3</td><td>LATCH</td><td>Consola → comando</td></tr><tr><td>4</td><td>DATA</td><td>Comando → consola</td></tr><tr><td>7</td><td>+5 V</td><td>—</td></tr>
</table></div>
<p class="mono" style="font-size:.8rem;color:var(--muted)">Nota: as cores dos fios variam entre comandos originais e clones — confirma sempre com o multímetro.</p>
<h2>Matriz de botões</h2>
<p>Com muitos botões (teclado, 16+ botões), organiza-os em linhas × colunas: 4×4 = 16 botões com 8 pinos. Ativas uma linha de cada vez e lês as colunas. Coloca um <b>díodo por botão</b> para evitar "ghosting" quando vários estão premidos.</p>
<h2>Analógicos</h2>
<p>Um joystick analógico tem dois potenciómetros (X e Y). Ligas o cursor de cada um a uma entrada ADC (o RP2040 tem 4 ADC de 12 bits: 0–4095). Calibra o centro no arranque e aplica uma <b>zona morta</b> (~5–8%) para evitar "drift". Para não ter drift nenhum, usa sticks de <b>efeito Hall</b>.</p>
<h2>Comandos modernos: USB e Bluetooth</h2>
<ul>
<li><b>USB HID:</b> com a biblioteca TinyUSB, o RP2040 pode ser host (ler comandos USB) ou device (ser um comando para PC).</li>
<li><b>Bluetooth:</b> o Pico W/Pico 2 W e o ESP32 suportam Bluetooth; a biblioteca Bluepad32 lê comandos de várias marcas.</li>
<li><b>Vibração:</b> motor ERM ou LRA comandado por MOSFET (ou driver DRV2605 por I2C).</li>
</ul>
<h2>Desenhar a PCB de um comando</h2>
<ul class="checklist">
<li><input type="checkbox" aria-label="feito"><span>Mede um comando de referência e modela a caixa primeiro (a PCB segue a forma da caixa).</span></li>
<li><input type="checkbox" aria-label="feito"><span>Pads interdigitados com ~0,3 mm de pista e espaço, acabamento ENIG, sem máscara de solda por cima.</span></li>
<li><input type="checkbox" aria-label="feito"><span>Furos de montagem e pinos de guia alinhados com a caixa.</span></li>
<li><input type="checkbox" aria-label="feito"><span>Proteção ESD no conector (díodos TVS) — os dedos do jogador estão a milímetros dos contactos.</span></li>
<li><input type="checkbox" aria-label="feito"><span>Alívio de tensão no cabo (abraçadeira ou nó).</span></li>
</ul>`,
  quiz: [
    { q: 'Que chip está dentro do comando NES?', o: ['Um microcontrolador ARM', 'Um shift register 4021', 'Um 555', 'Uma EEPROM'], a: 1, e: 'O 4021 converte os 8 botões paralelos numa sequência série.' },
    { q: 'Qual a função do sinal LATCH?', o: ['Alimentar o comando', 'Capturar o estado de todos os botões nesse instante', 'Vibrar', 'Enviar áudio'], a: 1, e: 'O latch "fotografa" os botões; depois os bits são lidos com o CLOCK.' },
    { q: 'Porque se usa um díodo por botão numa matriz?', o: ['Para iluminar', 'Para evitar ghosting com vários botões premidos', 'Para debounce', 'Para poupar pinos'], a: 1, e: 'Sem díodos, combinações de 3+ botões criam caminhos falsos.' }
  ]
});

M({
  id: 'video', level: 2, title: 'Vídeo e gráficos', time: '45 min',
  summary: 'Framebuffers, cores, ecrãs SPI, VGA, tiles, sprites e como chegar aos 60 FPS.',
  objectives: ['Calcular memória e largura de banda de vídeo', 'Ligar um ecrã ST7789', 'Perceber tiles, sprites e paletas'],
  body: `
<h2>Framebuffer e formatos de cor</h2>
<p>Um framebuffer é um bloco de RAM onde cada pixel ocupa N bits. Formatos comuns:</p>
<div class="tbl-wrap"><table>
<tr><th>Formato</th><th>Bits/pixel</th><th>Cores</th><th>Notas</th></tr>
<tr><td>1 bpp</td><td>1</td><td>2</td><td>Ecrãs OLED SSD1306 (Arduboy)</td></tr>
<tr><td>2 bpp</td><td>2</td><td>4</td><td>Game Boy (4 tons de verde/cinza)</td></tr>
<tr><td>Paleta 8 bpp</td><td>8</td><td>256 de uma paleta</td><td>Poupa RAM; efeitos de troca de paleta</td></tr>
<tr><td>RGB565</td><td>16</td><td>65 536</td><td>Formato nativo de ecrãs SPI (5 bits R, 6 G, 5 B)</td></tr>
<tr><td>RGB888</td><td>24</td><td>16,7 M</td><td>Ecrãs RGB paralelos, HDMI</td></tr>
</table></div>
<div data-tool="framebuffer"></div>
<h2>Ecrãs SPI (o caminho mais simples)</h2>
<div data-diagram="spidisplay"></div>
<p>Módulos como o <b>ST7789</b> (240×240 ou 320×240, 2,0–2,4") ou o <b>ILI9341</b> (320×240) têm controlador e memória própria. Ligações:</p>
<div class="tbl-wrap"><table>
<tr><th>Pino do ecrã</th><th>Função</th><th>RP2040</th></tr>
<tr><td>SCL/SCK</td><td>Relógio SPI</td><td>GP18 (SPI0 SCK)</td></tr>
<tr><td>SDA/MOSI</td><td>Dados</td><td>GP19 (SPI0 TX)</td></tr>
<tr><td>CS</td><td>Chip select</td><td>GP17</td></tr>
<tr><td>DC</td><td>Dados (1) / Comando (0)</td><td>GP16</td></tr>
<tr><td>RST</td><td>Reset</td><td>GP20</td></tr>
<tr><td>BL</td><td>Retroiluminação (PWM via MOSFET)</td><td>GP21</td></tr>
</table></div>
<p>A 62,5 MHz, um frame de 320×240×16 bits demora ~20 ms → ~50 FPS no máximo. Atenção: segundo as fichas técnicas da Sitronix, o ST7789V original pede um ciclo de relógio de escrita de 66 ns (cerca de 15 MHz, ~12 FPS), enquanto o ST7789V2 e o V3 aceitam 16 ns (62,5 MHz). Confirma a versão do controlador do teu módulo. Truques para chegar aos 60: atualizar só as zonas alteradas ("dirty rectangles"), usar 240×240, ou usar a interface paralela 8080 de 8 bits com PIO.</p>
<h2>VGA, composite e HDMI</h2>
<ul>
<li><b>VGA:</b> 640×480 a 60 Hz precisa de um relógio de pixel de 25,175 MHz, sinais HSYNC/VSYNC e três sinais analógicos R/G/B (0–0,7 V). Com o PIO do RP2040 e uma "DAC de resistências" (rede R‑2R) consegues VGA com poucos componentes — a biblioteca PicoDVI e os exemplos "pico‑playground" mostram como.</li>
<li><b>DVI/HDMI:</b> o RP2040 consegue gerar DVI 640×480 bit‑bang com PIO (PicoDVI) a 252 MHz de overclock; o RP2350 tem periférico HSTX dedicado.</li>
<li><b>Composite (TV antiga):</b> um único sinal com sincronismo e cor (PAL em Portugal). Mais difícil, mas é a ligação autêntica retro.</li>
</ul>
<h2>Tiles, sprites e paletas</h2>
<p>As consolas clássicas não tinham RAM para um framebuffer completo. Em vez disso:</p>
<ul>
<li><b>Tiles:</b> o fundo é uma grelha de blocos de 8×8 pixels. Guardas os desenhos dos tiles uma vez e um <b>tilemap</b> diz qual tile vai em cada posição. A NES tinha 32×30 tiles = 256×240 pixels.</li>
<li><b>Sprites:</b> objetos móveis (personagem, inimigos) desenhados por cima, com posição X/Y, tile, paleta e flip. A NES tinha 64 sprites, no máximo 8 por linha — daí o "flicker".</li>
<li><b>Scroll:</b> muda o ponto de início da leitura do tilemap — mover o mundo inteiro custa 2 registos.</li>
<li><b>Renderização por linha (scanline):</b> em vez de um framebuffer completo, calculas uma linha de cada vez num buffer pequeno e envias por DMA. Usa só alguns KB de RAM.</li>
</ul>
<pre><code><span class="c">// Converter RGB888 → RGB565</span>
<span class="k">static inline uint16_t</span> rgb565(<span class="k">uint8_t</span> r, <span class="k">uint8_t</span> g, <span class="k">uint8_t</span> b) {
    <span class="k">return</span> ((r & <span class="n">0xF8</span>) << <span class="n">8</span>) | ((g & <span class="n">0xFC</span>) << <span class="n">3</span>) | (b >> <span class="n">3</span>);
}
<span class="c">// Nota: o ST7789 espera big-endian; troca os bytes se enviares por DMA em 8 bits.</span></code></pre>
<div class="callout"><b class="t">Duplo buffer</b><p>Desenha o frame seguinte num buffer enquanto o outro é enviado ao ecrã; troca no fim. Com 264 KB de RAM, dois buffers de 320×240 RGB565 (2 × 150 KB) não cabem — usa 8 bpp com paleta, 240×240, ou renderização por scanline.</p></div>`,
  quiz: [
    { q: 'Quantos bytes ocupa um framebuffer 320×240 em RGB565?', o: ['76 800', '153 600', '230 400', '307 200'], a: 1, e: '320 × 240 × 2 bytes = 153 600 bytes (150 KB).' },
    { q: 'Para que serve o pino DC num ecrã SPI?', o: ['Alimentação DC', 'Distinguir comandos de dados', 'Debug', 'Desligar o ecrã'], a: 1, e: 'DC=0 → byte é comando; DC=1 → byte é dado de pixel.' },
    { q: 'Porque é que a NES usava tiles em vez de um framebuffer?', o: ['Por estética', 'Para poupar memória — RAM era muito cara', 'Porque os ecrãs não suportavam pixels', 'Para ter mais cores'], a: 1, e: 'Um framebuffer exigia dezenas de KB; com tiles bastavam 2 KB de VRAM.' }
  ]
});

M({
  id: 'audio', level: 2, title: 'Áudio e chiptune', time: '35 min',
  summary: 'PWM, DAC, I2S, amplificadores e síntese de som estilo 8 bits.',
  objectives: ['Gerar som por PWM com filtro', 'Ligar um amplificador', 'Programar ondas quadrada, triangular e ruído'],
  body: `
<h2>Três maneiras de fazer som</h2>
<div class="tbl-wrap"><table>
<tr><th>Método</th><th>Qualidade</th><th>Componentes</th><th>Notas</th></tr>
<tr><td>Buzzer piezo + GPIO</td><td>Baixa</td><td>1</td><td>Só bips</td></tr>
<tr><td>PWM + filtro RC + amplificador</td><td>Média (8–10 bits)</td><td>R, C, PAM8302A</td><td>O mais comum em consolas DIY</td></tr>
<tr><td>I2S + DAC/amplificador digital</td><td>Alta (16 bits)</td><td>MAX98357A ou PCM5102A</td><td>Som limpo, poucos componentes</td></tr>
</table></div>
<h2>PWM como DAC</h2>
<p>Um sinal PWM rápido (ex.: 125 MHz ÷ 256 ≈ 488 kHz) com duty cycle variável, filtrado por um passa-baixo, transforma-se numa tensão analógica. Atualizas o duty a 22 050 ou 44 100 vezes por segundo com uma interrupção de timer ou DMA.</p>
<p>Filtro RC: <code>fc = 1 ÷ (2π × R × C)</code>. Com R = 1 kΩ e C = 10 nF → fc ≈ 15,9 kHz: deixa passar o áudio e corta a portadora PWM.</p>
<figure>
<svg viewBox="0 0 600 140" width="600" role="img" aria-label="Circuito PWM com filtro RC e amplificador">
  <rect class="svg-box" x="10" y="45" width="90" height="50" rx="6"/><text class="svg-t" x="55" y="75" text-anchor="middle">GPIO PWM</text>
  <path d="M100 70 H150" class="svg-cu"/>
  <path d="M150 70 l6 -10 l12 20 l12 -20 l12 20 l12 -20 l6 10" class="svg-cu" style="stroke:var(--gold)"/><text class="svg-m" x="180" y="50" text-anchor="middle">R 1kΩ</text>
  <path d="M210 70 H330 M260 70 V88 M246 88 H274 M246 96 H274 M260 96 V118 M248 118 H272" class="svg-cu"/><text class="svg-m" x="286" y="98">C 10nF</text>
  <text class="svg-m" x="244" y="134">GND</text>
  <rect class="svg-box" x="330" y="40" width="120" height="60" rx="6"/><text class="svg-t" x="390" y="67" text-anchor="middle">PAM8302A</text><text class="svg-m" x="390" y="84" text-anchor="middle">2,5 W classe D</text>
  <path d="M450 70 H510" class="svg-cu"/>
  <path d="M510 55 h14 v30 h-14 z M524 55 l26 -18 v66 l-26 -18" class="svg-cu" style="stroke:var(--text)"/><text class="svg-m" x="534" y="122" text-anchor="middle">8 Ω</text>
</svg>
<figcaption>FIG 12.1 — Cadeia de áudio típica: PWM → filtro passa‑baixo → amplificador → altifalante. Acrescenta um condensador de acoplamento de 1 µF se o amplificador não tiver entrada diferencial.</figcaption>
</figure>
<h2>Síntese chiptune</h2>
<p>A APU da NES tinha 5 canais. Podes imitá-los em software com poucas linhas:</p>
<ul>
<li><b>Quadrada</b> (pulse): liga/desliga com duty 12,5%, 25%, 50% — melodias.</li>
<li><b>Triangular</b>: graves suaves — linhas de baixo.</li>
<li><b>Ruído</b>: gerador pseudo‑aleatório (LFSR) — percussão e explosões.</li>
<li><b>Amostras (DPCM/PCM)</b>: vozes e baterias digitalizadas.</li>
</ul>
<div data-tool="synth"></div>
<pre><code><span class="c">// Mistura de 2 canais num sample (chamado 22 050 vezes/s)</span>
<span class="k">uint8_t</span> next_sample(<span class="k">void</span>) {
    ph1 += inc1; ph2 += inc2;                   <span class="c">// acumuladores de fase de 32 bits</span>
    <span class="k">int</span> sq  = (ph1 < duty1) ? <span class="n">40</span> : -<span class="n">40</span>;           <span class="c">// onda quadrada</span>
    <span class="k">int</span> tri = (ph2 >> <span class="n">24</span>); tri = (tri < <span class="n">128</span> ? tri : <span class="n">255</span> - tri) - <span class="n">64</span>;
    <span class="k">return</span> (<span class="k">uint8_t</span>)(<span class="n">128</span> + sq + tri / <span class="n">2</span>);
}
<span class="c">// inc = freq × 2^32 / sample_rate</span></code></pre>
<div class="callout warn"><b class="t">Ruído na saída</b><p>Se ouves um zumbido que muda com o que aparece no ecrã, é ruído digital a entrar no áudio. Soluções: ferrite + condensador na alimentação do amplificador, plano de massa contínuo, pistas de áudio longe do SPI do ecrã, e desligar o amplificador (pino SD) quando não há som.</p></div>`,
  quiz: [
    { q: 'Qual a frequência de corte de um filtro RC com 1 kΩ e 10 nF?', o: ['~1,6 kHz', '~15,9 kHz', '~159 kHz', '~100 Hz'], a: 1, e: 'fc = 1/(2π·1000·10⁻⁸) ≈ 15 915 Hz.' },
    { q: 'Que canal da NES era usado para percussão?', o: ['Quadrada', 'Triangular', 'Ruído (LFSR)', 'Nenhum'], a: 2, e: 'O ruído pseudo‑aleatório imita pratos, tambores e explosões.' },
    { q: 'Que chip recebe I2S e entrega diretamente potência ao altifalante?', o: ['MAX98357A', 'W25Q128', '74HC595', 'AP2112K'], a: 0, e: 'O MAX98357A é um DAC I2S com amplificador classe D de ~3 W.' }
  ]
});
