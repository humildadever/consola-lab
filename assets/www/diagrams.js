/* Diagramas SVG extra, inseridos nos módulos com <div data-diagram="id"> */
(function () {
  const t = (x, y, s, c = 'svg-t', a = 'middle') => `<text class="${c}" x="${x}" y="${y}" text-anchor="${a}">${s}</text>`;
  const box = (x, y, w, h, cls = 'svg-box') => `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>`;
  const ln = (d, c = 'svg-cu') => `<path class="${c}" d="${d}"/>`;
  const gold = 'svg-cu d-gold';
  const gnd = (x, y) => `<path class="svg-cu" d="M${x} ${y}V${y + 8}M${x - 12} ${y + 8}H${x + 12}M${x - 8} ${y + 13}H${x + 8}M${x - 4} ${y + 18}H${x + 4}"/>`;
  const res = (x, y, w, h, lab, side) => box(x, y, w, h) + t(x + w / 2, y + h / 2 + 4, lab, 'svg-m');
  const D = {};
  const wrap = (vb, body, label) => `<svg viewBox="0 0 ${vb}" width="${vb.split(' ')[0] || 640}" role="img" aria-label="${label}">${body}</svg>`;

  D.led = { h: 220, cap: 'FIG 2.1 — Circuito básico: resistência em série com o LED limita a corrente. A queda de tensão no LED (Vf) é subtraída antes de aplicar a lei de Ohm.', label: 'Circuito com bateria, resistência e LED',
    svg: `${ln('M80 50V100M80 115V170H560V50H440')}${ln('M80 50H200M280 50H400')}
    ${ln('M65 100H95')}<path class="svg-cu" style="stroke-width:5" d="M72 115H88"/>
    ${t(55, 112, '3,3 V', 'svg-t', 'end')}
    ${box(200, 36, 80, 28)}${t(240, 55, '68 Ω', 'svg-t')}
    <polygon points="400,34 400,66 440,50" class="svg-cuf" style="opacity:.85"/>${ln('M440 34V66')}
    ${ln('M420 28l14-12M432 32l14-12', 'svg-cu d-gold')}
    ${t(420, 92, 'LED  Vf ≈ 2,0 V', 'svg-m')}
    ${t(130, 40, 'I = 19 mA →', 'svg-m')}
    ${t(320, 130, 'R = (3,3 − 2,0) ÷ 0,019 ≈ 68 Ω', 'svg-t')}
    ${gnd(320, 170)}${t(350, 192, 'GND (massa)', 'svg-m', 'start')}` };

  D.mosfet = { h: 250, cap: 'FIG 4.1 — MOSFET como interruptor do lado da massa (low‑side). O GPIO só liga a gate; a corrente da carga passa de dreno para source. A resistência de 100 kΩ garante desligado no arranque.', label: 'MOSFET de canal N a comutar uma carga',
    svg: `${t(320, 18, '+5 V (ou bateria)', 'svg-m')}${ln('M320 24V50')}
    ${box(296, 50, 48, 56)}${t(320, 82, 'carga', 'svg-m')}${t(400, 70, 'motor / retroiluminação', 'svg-m', 'start')}
    ${ln('M320 106V130')}${box(290, 130, 60, 60)}${t(320, 165, 'N‑MOSFET', 'svg-m')}
    ${t(336, 126, 'D', 'svg-m', 'start')}${t(336, 204, 'S', 'svg-m', 'start')}${t(280, 154, 'G', 'svg-m', 'end')}
    ${ln('M320 190V226')}${gnd(320, 226).replace(/V234/, 'V234')}
    ${ln('M290 160H200M140 160H80')}${box(140, 148, 60, 24)}${t(170, 164, '100 Ω', 'svg-m')}
    ${t(70, 164, 'GPIO', 'svg-t', 'end')}
    <circle cx="240" cy="160" r="3" class="svg-cuf"/>${ln('M240 160V186')}${box(228, 186, 24, 34)}${t(240, 207, '100k', 'svg-m')}${ln('M240 220V226')}${gnd(240, 226)}` };

  D.pullup = { h: 250, cap: 'FIG 7.1 — Pull‑up: a resistência mantém o pino a 1 (3,3 V) quando o botão está solto; ao carregar, o pino liga à massa e lê 0. Lógica invertida: carregado = 0.', label: 'Botão com resistência pull-up',
    svg: `${t(300, 18, '+3,3 V', 'svg-t')}${ln('M300 24V48')}${box(288, 48, 24, 52)}${t(300, 78, '10k', 'svg-m')}${ln('M300 100V120')}
    <circle cx="300" cy="120" r="3.5" class="svg-cuf"/>${ln('M300 120H420')}${box(420, 95, 150, 50)}${t(495, 125, 'GPIO (entrada)', 'svg-t')}
    ${ln('M300 120V150')}<circle cx="300" cy="150" r="3.5" class="svg-cu" style="fill:var(--bg)"/>${ln('M300 150L322 176')}<circle cx="300" cy="190" r="3.5" class="svg-cu" style="fill:var(--bg)"/>${ln('M300 190V212')}${gnd(300, 212)}
    ${t(340, 172, 'botão', 'svg-m', 'start')}
    ${t(20, 110, 'Solto → 1', 'svg-t', 'start')}${t(20, 130, 'pino a 3,3 V', 'svg-m', 'start')}
    ${t(20, 190, 'Carregado → 0', 'svg-t', 'start')}${t(20, 210, 'pino à massa', 'svg-m', 'start')}` };

  D.rp2040 = { h: 300, cap: 'FIG 8.1 — Visão simplificada do RP2040. A flash é externa (QSPI); os periféricos são partilhados pelos dois núcleos.', label: 'Diagrama de blocos do RP2040',
    svg: `${box(130, 20, 380, 250, 'svg-box d-hi')}${t(320, 42, 'RP2040', 'svg-t')}
    ${box(150, 60, 110, 44)}${t(205, 86, 'Cortex‑M0+ #0', 'svg-m')}${box(380, 60, 110, 44)}${t(435, 86, 'Cortex‑M0+ #1', 'svg-m')}
    ${box(270, 60, 100, 44)}${t(320, 86, 'DMA', 'svg-m')}
    ${ln('M205 104V124M435 104V124M320 104V124', 'svg-cu')}${ln('M150 124H490', 'svg-cu')}${t(320, 120, 'barramento', 'svg-m')}
    ${box(150, 140, 140, 44)}${t(220, 166, 'SRAM 264 KB', 'svg-m')}${box(350, 140, 140, 44)}${t(420, 166, '2× PIO (8 máquinas)', 'svg-m')}
    ${box(150, 200, 70, 50)}${t(185, 229, 'SPI', 'svg-m')}${box(228, 200, 60, 50)}${t(258, 229, 'I2C', 'svg-m')}${box(296, 200, 60, 50)}${t(326, 229, 'PWM', 'svg-m')}${box(364, 200, 60, 50)}${t(394, 229, 'ADC', 'svg-m')}${box(432, 200, 58, 50)}${t(461, 229, 'USB', 'svg-m')}
    ${ln('M185 184V200M258 184V200M326 184V200M394 184V200M461 184V200', 'svg-cu')}
    ${box(560, 120, 70, 80)}${t(595, 156, 'Flash', 'svg-m')}${t(595, 172, 'QSPI', 'svg-m')}${ln('M510 160H560', gold)}${t(535, 150, 'XIP', 'svg-m')}
    ${t(50, 150, 'GPIO ×30', 'svg-t')}${ln('M80 160H130', gold)}` };

  D.nes = { h: 250, cap: 'FIG 10.1 — Comando NES: oito botões entram em paralelo num registo de deslocamento 4021. O CPU gera LATCH (captura) e CLOCK (desloca) e lê um bit de cada vez em DATA.', label: 'Botões a entrar num registo de deslocamento',
    svg: `${['A', 'B', 'Sel', 'Sta', '↑', '↓', '←', '→'].map((b, i) => box(30 + i * 52, 20, 44, 34) + t(52 + i * 52, 42, b, 'svg-m') + ln(`M${52 + i * 52} 54V100`, gold)).join('')}
    ${box(30, 100, 408, 56, 'svg-box d-hi')}${t(234, 134, '4021 — registo de deslocamento 8 bits', 'svg-t')}
    ${ln('M438 128H500')}${t(470, 120, 'DATA', 'svg-m')}
    ${box(500, 90, 110, 100)}${t(555, 145, 'CPU', 'svg-t')}
    ${ln('M500 100H470M500 120H470', gold)}
    ${t(234, 190, 'LATCH ← CPU     CLOCK ← CPU     DATA → CPU', 'svg-m')}
    ${t(234, 220, 'Ordem dos bits: A, B, Select, Start, ↑, ↓, ←, →', 'svg-m')}` };

  D.spidisplay = { h: 170, cap: 'FIG 11.1 — Caminho do pixel: o jogo desenha no framebuffer em RAM; o DMA envia‑o pelo SPI ao controlador do ecrã, sem ocupar o CPU.', label: 'Framebuffer para ecrã via DMA e SPI',
    svg: `${box(20, 40, 150, 80, 'svg-box d-hi')}${t(95, 76, 'Framebuffer', 'svg-t')}${t(95, 96, 'RGB565 · 2 B/pixel', 'svg-m')}
    ${ln('M170 80H230', gold)}${box(230, 55, 80, 50)}${t(270, 84, 'DMA', 'svg-t')}
    ${ln('M310 80H370', gold)}${box(370, 55, 90, 50)}${t(415, 78, 'SPI', 'svg-t')}${t(415, 94, 'SCK·MOSI·DC', 'svg-m')}
    ${ln('M460 80H500', gold)}${box(500, 30, 120, 100)}${t(560, 78, 'ST7789', 'svg-t')}${t(560, 96, 'ecrã 320×240', 'svg-m')}
    ${t(95, 150, 'RAM do RP2040', 'svg-m')}${t(270, 150, 'sem CPU', 'svg-m')}` };

  D.layers = { h: 270, cap: 'FIG 20.1 — Cada camada só fala com a de baixo. Trocar de chip obriga a reescrever só a camada HAL.', label: 'Camadas do firmware',
    svg: [['Jogo', 'init() · update() · draw()', 'svg-box d-hi'], ['API do jogo', 'px_draw_sprite() · px_btn() · px_sfx()', 'svg-box'], ['Sistema', 'arranque · menu · cartucho · bateria', 'svg-box'], ['Serviços', 'vídeo · áudio · input · armazenamento', 'svg-box'], ['HAL (drivers)', 'SPI · DMA · PWM · GPIO', 'svg-box'], ].map((l, i) =>
      box(120, 14 + i * 50, 400, 40, l[2]) + t(320, 31 + i * 50, l[0], 'svg-t') + t(320, 46 + i * 50, l[1], 'svg-m') + (i < 4 ? ln(`M320 ${54 + i * 50}V${64 + i * 50}`, gold) : '')).join('') };

  D.decode = { h: 250, cap: 'FIG 21.1 — Mapa de 64 KB do 6502. As linhas A15–A13 escolhem que chip responde; a ROM fica no topo porque o vetor de reset está em $FFFC.', label: 'Mapa de memória com descodificação de endereços',
    svg: `${box(220, 20, 200, 210)}
    ${box(220, 20, 200, 90, 'svg-box d-hi')}${t(320, 62, 'ROM  $8000–$FFFF', 'svg-t')}${t(320, 82, 'A15 = 1', 'svg-m')}
    ${box(220, 110, 200, 30)}${t(320, 130, 'livre  $4000–$7FFF (parte)', 'svg-m')}
    ${box(220, 140, 200, 40, 'svg-box d-gold-fill')}${t(320, 160, 'E/S  $6000–$7FFF', 'svg-t')}${t(320, 174, 'A15=0 · A14=1 · A13=1', 'svg-m')}
    ${box(220, 180, 200, 50)}${t(320, 202, 'RAM  $0000–$3FFF', 'svg-t')}${t(320, 218, 'A15=0 · A14=0', 'svg-m')}
    ${t(210, 28, '$FFFF', 'svg-m', 'end')}${t(210, 236, '$0000', 'svg-m', 'end')}${t(210, 118, '$8000', 'svg-m', 'end')}
    ${t(540, 62, '/CE da ROM = NOT A15', 'svg-m')}${ln('M420 62H452')}` };

  D.bank = { h: 280, cap: 'FIG 19.1 — Mapper tipo UxROM: o CPU vê sempre a mesma janela, mas o registo de banco decide que pedaço da ROM aparece nela.', label: 'Troca de bancos de ROM',
    svg: `${box(20, 30, 160, 220)}${t(100, 20, 'CPU vê', 'svg-m')}
    ${box(20, 30, 160, 120, 'svg-box d-hi')}${t(100, 80, 'janela', 'svg-t')}${t(100, 100, '$8000–$BFFF', 'svg-m')}${t(100, 118, '(16 KB)', 'svg-m')}
    ${box(20, 150, 160, 100)}${t(100, 196, '$C000–$FFFF fixo', 'svg-m')}
    ${box(250, 100, 130, 60, 'svg-box d-gold-fill')}${t(315, 128, 'Registo de', 'svg-t')}${t(315, 146, 'banco = 3', 'svg-t')}
    ${ln('M180 90H215V130H250', gold)}${t(215, 60, 'escrita em $8000', 'svg-m')}
    ${[0, 1, 2, 3, 4, 5, 6, 7].map(i => box(500, 14 + i * 32, 120, 28, i === 3 ? 'svg-box d-hi' : 'svg-box') + t(560, 33 + i * 32, 'Banco ' + i, i === 3 ? 'svg-t' : 'svg-m')).join('')}${t(560, 280, 'ROM grande', 'svg-m')}
    ${ln('M380 130H440V110H500', gold)}` };

  D.swd = { h: 150, cap: 'FIG 24.1 — Debug por SWD: apenas dois fios de sinal mais massa. Mantém sempre um conector de 3 pinos na PCB.', label: 'Sonda de debug ligada ao RP2040 por SWD',
    svg: `${box(20, 40, 120, 70)}${t(80, 80, 'PC · GDB', 'svg-t')}${ln('M140 75H210', gold)}${t(175, 66, 'USB', 'svg-m')}
    ${box(210, 40, 130, 70)}${t(275, 72, 'Debug Probe', 'svg-t')}${t(275, 92, 'OpenOCD', 'svg-m')}
    ${ln('M340 55H460M340 75H460M340 95H460')}${t(400, 50, 'SWCLK', 'svg-m')}${t(400, 70, 'SWDIO', 'svg-m')}${t(400, 90, 'GND', 'svg-m')}
    ${box(460, 40, 150, 70, 'svg-box d-hi')}${t(535, 80, 'RP2040 (PIXEL‑1)', 'svg-t')}` };

  window.mountDiagrams = function (root) {
    root.querySelectorAll('[data-diagram]').forEach(el => {
      const d = D[el.dataset.diagram]; if (!d) return;
      el.outerHTML = `<figure class="diagram"><svg viewBox="0 0 640 ${d.h}" width="640" role="img" aria-label="${d.label}">${d.svg}</svg><figcaption>${d.cap}</figcaption></figure>`;
    });
  };
})();
