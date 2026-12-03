/* Capítulo 0: material e compras (estado só em memória; não compra nada sozinho, não inventa preços) */
(function () {
  window.BOM = { main: [
      ['U1', 'RP2040', 'QFN‑56', 1, 'Microcontrolador'],
      ['U2', 'W25Q128JVSIQ', 'SOIC‑8', 1, 'Flash do firmware (16 MB)'],
      ['U3', 'AP2112K‑3.3', 'SOT‑23‑5', 1, 'LDO 3,3 V 600 mA'],
      ['U4', 'MCP73831T‑2ACI', 'SOT‑23‑5', 1, 'Carregador LiPo (R_PROG 2 kΩ → 500 mA)'],
      ['U5', 'PAM8302AAD', 'SOIC‑8', 1, 'Amplificador de áudio'],
      ['U6', 'USBLC6‑2SC6', 'SOT‑23‑6', 1, 'Proteção ESD USB'],
      ['Q1', 'AO3401A', 'SOT‑23', 1, 'Power path (P‑MOS)'],
      ['Q2, Q3', 'AO3400A', 'SOT‑23', 2, 'Retroiluminação e vibração'],
      ['D1', 'SS14', 'SMA', 1, 'Schottky VBUS → VSYS'],
      ['D2', 'SS14', 'SMA', 1, 'Roda livre do motor'],
      ['Y1', 'Cristal 12 MHz', '3225', 1, 'Relógio do RP2040'],
      ['C×14', '100 nF X7R', '0603', 14, 'Desacoplamento'],
      ['C×6', '10 µF X5R', '0805', 6, 'Reguladores e bulk'],
      ['C×2', '15 pF C0G', '0603', 2, 'Carga do cristal (ajustar ao CL)'],
      ['R', '27 Ω', '0603', 2, 'Série USB D+/D−'],
      ['R', '5,1 kΩ', '0603', 2, 'CC1/CC2 USB‑C'],
      ['R', '1 kΩ / 10 kΩ / 100 kΩ', '0603', 10, 'Diversos, pull‑ups, divisor da bateria'],
      ['R', '2 kΩ', '0603', 1, 'R_PROG do carregador'],
      ['J1', 'USB‑C 16 pinos', 'SMD', 1, 'Carregar e programar'],
      ['J2', 'JST‑PH 2 pinos', 'THT/SMD', 1, 'Bateria'],
      ['J3', 'Conector de borda 2×5 (ou 1×10)', 'THT', 1, 'Slot do cartucho'],
      ['J4', 'FPC/pinos do ecrã', '—', 1, 'Ecrã ST7789 320×240 2,4"'],
      ['SW1–8', 'Tact 4×4 ou pads + membrana', 'SMD', 8, 'Cruz, A, B, Start, Select'],
      ['SW9, SW10', 'Tact 3×4', 'SMD', 2, 'RESET e BOOTSEL'],
      ['SW11', 'Interruptor deslizante', 'SMD', 1, 'ON/OFF'],
      ['LS1', 'Altifalante 8 Ω 1 W 20 mm', '—', 1, 'Som'],
      ['M1', 'Motor ERM 10 mm', '—', 1, 'Vibração (opcional)'],
      ['BT1', 'LiPo 1S 1200 mAh com PCM', '—', 1, 'Bateria']
    ], cart: [
      ['U1', 'W25Q128JVSIQ', 'SOIC‑8', 1, 'ROM do jogo (16 MB)'],
      ['U2', 'FM25V02A', 'SOIC‑8', 1, 'Saves (FRAM 32 KB)'],
      ['C1, C2', '100 nF', '0603', 2, 'Desacoplamento'],
      ['R1, R2', '10 kΩ', '0603', 2, 'Pull‑up dos CS']
    ] };
  const clean = s => String(s).replace(/\u2011/g, '-');
  const enc = encodeURIComponent;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ícones de ferramentas (64×48, mesmo estilo dos componentes) */
  const G = '<defs><linearGradient id="mg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9dde3"/><stop offset="1" stop-color="#8e949c"/></linearGradient></defs>';
  const T = {
    t_iron: '<rect x="3" y="19" width="30" height="11" rx="5.5" fill="#2b2e33"/><rect x="22" y="19" width="5" height="11" fill="#e0782c"/><rect x="33" y="22.5" width="13" height="4" fill="url(#mg1)"/><path d="M46 22l14 2.5L46 27z" fill="#c9ced6"/><circle cx="59" cy="24.5" r="2" fill="#ff7a2f" opacity=".8"/>',
    t_solder: '<circle cx="28" cy="24" r="17" fill="#b8bcc4"/><circle cx="28" cy="24" r="12" fill="none" stroke="#8e949c" stroke-width="3"/><circle cx="28" cy="24" r="5" fill="#2b2e33"/><path d="M44 30c8 2 12 8 16 8" fill="none" stroke="#c9ced6" stroke-width="2"/>',
    t_flux: '<rect x="10" y="18" width="30" height="12" rx="3" fill="#e8eef5" stroke="#8e949c"/><rect x="14" y="18" width="14" height="12" fill="#f1b24a" opacity=".85"/><rect x="2" y="21" width="8" height="6" fill="#8e949c"/><rect x="0" y="19" width="3" height="10" fill="#555"/><path d="M40 22h14l4 2-4 2H40z" fill="#c9ced6"/><circle cx="60" cy="29" r="2" fill="#f1b24a"/>',
    t_wick: '<rect x="8" y="12" width="40" height="24" rx="12" fill="#b9733a"/><path d="M14 16h28M12 21h32M12 27h32M14 32h28" stroke="#e5a36a" stroke-width="2"/><path d="M48 24c6 0 8 6 14 6" fill="none" stroke="#c98652" stroke-width="5"/>',
    t_dmm: '<rect x="18" y="3" width="28" height="42" rx="4" fill="#f2c230"/><rect x="22" y="7" width="20" height="11" rx="2" fill="#a8d6b0"/><text x="40" y="16" font-size="8" text-anchor="end" font-family="monospace" fill="#223">0.00</text><circle cx="32" cy="29" r="7" fill="#33363b"/><path d="M32 29l4-4" stroke="#fff" stroke-width="1.5"/><circle cx="24" cy="41" r="2" fill="#c0392b"/><circle cx="32" cy="41" r="2" fill="#222"/><circle cx="40" cy="41" r="2" fill="#222"/>',
    t_tweez: '<path d="M6 40L52 22" stroke="#8e949c" stroke-width="4" stroke-linecap="round"/><path d="M6 8L52 26" stroke="url(#mg1)" stroke-width="4" stroke-linecap="round"/><path d="M52 22l8 3-8 1z" fill="#c9ced6"/><path d="M4 7l6 2M4 41l6-2" stroke="#2b2e33" stroke-width="5" stroke-linecap="round"/>',
    t_bread: '<rect x="6" y="6" width="52" height="36" rx="3" fill="#f2efe8" stroke="#bdb8ab"/><path d="M9 10h46" stroke="#d33" stroke-width="1.5"/><path d="M9 14h46" stroke="#36c" stroke-width="1.5"/><path d="M9 34h46" stroke="#d33" stroke-width="1.5"/><path d="M9 38h46" stroke="#36c" stroke-width="1.5"/><g fill="#8f8a7c"><circle cx="14" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><circle cx="26" cy="21" r="1"/><circle cx="32" cy="21" r="1"/><circle cx="38" cy="21" r="1"/><circle cx="44" cy="21" r="1"/><circle cx="50" cy="21" r="1"/><circle cx="14" cy="27" r="1"/><circle cx="20" cy="27" r="1"/><circle cx="26" cy="27" r="1"/><circle cx="32" cy="27" r="1"/><circle cx="38" cy="27" r="1"/><circle cx="44" cy="27" r="1"/><circle cx="50" cy="27" r="1"/></g><path d="M20 21c4-8 14-8 18 0" fill="none" stroke="#e0782c" stroke-width="2"/><path d="M26 27c4 8 14 8 18 0" fill="none" stroke="#2a8f4a" stroke-width="2"/>',
    t_lens: '<circle cx="26" cy="21" r="15" fill="#cfe8f5" opacity=".8" stroke="#555" stroke-width="4"/><path d="M17 15a11 11 0 0 1 8-5" stroke="#fff" stroke-width="2" fill="none"/><path d="M37 33l17 11" stroke="#2b2e33" stroke-width="6" stroke-linecap="round"/>',
    t_esd: '<ellipse cx="22" cy="20" rx="14" ry="10" fill="none" stroke="#2b6bd0" stroke-width="7"/><rect x="16" y="9" width="12" height="6" rx="2" fill="#8e949c"/><path d="M28 28c10 8 14 10 22 8" fill="none" stroke="#333" stroke-width="2"/><rect x="50" y="32" width="10" height="8" rx="2" fill="#c9ced6"/>',
    t_glasses: '<ellipse cx="18" cy="26" rx="12" ry="9" fill="#cfe8f5" opacity=".75" stroke="#2b2e33" stroke-width="3"/><ellipse cx="46" cy="26" rx="12" ry="9" fill="#cfe8f5" opacity=".75" stroke="#2b2e33" stroke-width="3"/><path d="M30 24q2-3 4 0M6 22L2 16M58 22l4-6" stroke="#2b2e33" stroke-width="3" fill="none"/>',
    t_stand: '<rect x="6" y="38" width="50" height="6" rx="2" fill="#4a4e55"/><path d="M14 38v-6l10-2v-8l10 2v-6l10 2" fill="none" stroke="#c9ced6" stroke-width="3"/><path d="M38 26c4 4 8 4 12 0" fill="none" stroke="#8e949c" stroke-width="3"/><rect x="12" y="32" width="8" height="6" fill="#e0782c"/>',
    t_fan: '<rect x="8" y="4" width="48" height="40" rx="5" fill="#33363b"/><circle cx="32" cy="24" r="15" fill="#1f2125"/><path d="M32 24c-2-9 4-12 8-10-2 3-3 6-8 10zM32 24c9-2 12 4 10 8-3-2-6-3-10-8zM32 24c2 9-4 12-8 10 2-3 3-6 8-10zM32 24c-9 2-12-4-10-8 3 2 6 3 10 8z" fill="#8fb8e8"/><circle cx="32" cy="24" r="3" fill="#c9ced6"/>',
    t_logic: '<rect x="8" y="10" width="40" height="28" rx="3" fill="#2f5db0"/><rect x="12" y="14" width="16" height="6" fill="#16295a"/><g stroke="#e8c14a" stroke-width="2"><path d="M48 14h12M48 19h12M48 24h12M48 29h12M48 34h12"/></g><path d="M14 30h6v-5h6v5h6" fill="none" stroke="#9fe0a0" stroke-width="1.5"/>',
    t_psu: '<rect x="6" y="8" width="52" height="32" rx="3" fill="#3c4048"/><rect x="11" y="12" width="26" height="12" rx="1.5" fill="#0f2a14"/><text x="35" y="22" font-size="9" text-anchor="end" font-family="monospace" fill="#5df07a">5.00</text><circle cx="46" cy="18" r="5" fill="#8e949c"/><circle cx="14" cy="33" r="3" fill="#c0392b"/><circle cx="24" cy="33" r="3" fill="#222"/><circle cx="48" cy="33" r="4" fill="#8e949c"/>',
    t_hotair: '<rect x="4" y="12" width="30" height="14" rx="6" fill="#33363b"/><rect x="12" y="26" width="9" height="18" rx="3" fill="#2b2e33"/><rect x="34" y="14" width="12" height="10" fill="url(#mg1)"/><path d="M48 15q6 4 0 9M54 13q8 6 0 13" stroke="#ff7a2f" stroke-width="2" fill="none"/>',
    t_scope: '<rect x="4" y="6" width="56" height="36" rx="3" fill="#33363b"/><rect x="8" y="10" width="36" height="28" rx="2" fill="#0d1f14"/><path d="M10 24q4-12 8 0t8 0 8 0 8 0" fill="none" stroke="#5df07a" stroke-width="1.5"/><circle cx="52" cy="16" r="4" fill="#8e949c"/><circle cx="52" cy="30" r="4" fill="#8e949c"/>',
    t_probe: '<rect x="8" y="8" width="40" height="30" rx="3" fill="#1f7a46"/><rect x="12" y="14" width="14" height="14" rx="1" fill="#222"/><circle cx="40" cy="14" r="3" fill="#c9ced6"/><g fill="#e8c14a"><rect x="50" y="14" width="10" height="3"/><rect x="50" y="21" width="10" height="3"/><rect x="50" y="28" width="10" height="3"/></g>'
  };
  const icon = k => k in T ? `<svg viewBox="0 0 64 48" width="64" height="48" aria-hidden="true">${G}${T[k]}</svg>` : window.compIcon(k);

  /* ferramentas e módulos (sem preços) */
  const bench = [
    ['t_iron', 'Ferro de soldar com controlo de temperatura', 'TS101, Pinecil ou estação T12', 'adjustable temperature soldering iron'],
    ['t_stand', 'Suporte para o ferro', 'Obrigatório por segurança', 'soldering iron stand'],
    ['t_solder', 'Solda 0,5–0,8 mm com fluxo', 'Preferir liga com chumbo se for só para ti; sem chumbo exige mais temperatura', 'solder wire 0.6mm flux core'],
    ['t_flux', 'Fluxo em gel no‑clean', 'Seringa', 'no clean flux gel syringe'],
    ['t_wick', 'Malha dessoldadora e bomba de sucção', 'Para corrigir erros', 'desoldering braid and desoldering pump'],
    ['t_dmm', 'Multímetro com teste de continuidade', 'O instrumento mais usado', 'digital multimeter continuity buzzer'],
    ['t_tweez', 'Pinça fina ESD', 'Para SMD', 'ESD tweezers fine tip'],
    ['t_bread', 'Breadboard e fios jumper', 'Para o protótipo', 'breadboard jumper wires kit'],
    ['t_lens', 'Lupa ou microscópio USB', 'Para inspecionar soldaduras', 'USB microscope'],
    ['t_glasses', 'Óculos de proteção', 'Segurança', 'safety glasses'],
    ['t_fan', 'Extrator de fumos', 'Com filtro de carvão', 'solder fume extractor carbon filter'],
    ['t_esd', 'Pulseira ou tapete antiestático', 'Protege os chips', 'ESD wrist strap mat']
  ];
  const bench2 = [
    ['t_logic', 'Analisador lógico 8 canais, 24 MHz', 'Para depurar SPI, I²C e UART', '8 channel logic analyzer 24MHz'],
    ['t_psu', 'Fonte de bancada com limite de corrente', 'Evita queimar a placa', 'bench power supply adjustable current limit'],
    ['t_hotair', 'Estação de ar quente com pré-aquecimento', 'Para QFN e retrabalho', 'hot air rework station preheater'],
    ['t_scope', 'Osciloscópio 2 canais, ≥50 MHz', 'Para sinais rápidos', 'oscilloscope 2 channel 50MHz'],
    ['t_probe', 'Debug probe SWD', 'Raspberry Pi Debug Probe', 'Raspberry Pi Debug Probe']
  ];
  const proto = [
    ['mod', 'Raspberry Pi Pico', 'Com RP2040; o cérebro do protótipo', 'Raspberry Pi Pico', 1],
    ['lcd', 'Módulo de ecrã ST7789 2,4" 320×240 SPI', 'Confirma o controlador e a ordem dos pinos antes de ligar', '2.4 inch ST7789 320x240 SPI display module', 1],
    ['sw', 'Botões tácteis 6×6 mm', '8 usados, mais alguns de reserva', 'tactile push button 6x6mm', 10],
    ['mod', 'Módulo amplificador PAM8302', 'Áudio mono', 'PAM8302 amplifier module', 1],
    ['spk', 'Altifalante 8 Ω 1 W', '20 mm ou semelhante', 'speaker 8 ohm 1W 20mm', 1],
    ['usb', 'Cabo USB de dados', 'Ficha micro‑USB para o Pico', 'micro USB data cable', 1]
  ];

  function icoFor(r) {
    const a = r[0], n = clean(r[1]);
    if (/RP2040/.test(n)) return 'qfn';
    if (/SOIC/i.test(clean(r[2]))) return 'soic';
    if (/SOT-23-6/.test(clean(r[2]))) return 'ic6';
    if (/SOT-23-5/.test(clean(r[2]))) return 'ic5';
    if (/^Q/.test(a)) return 'fet';
    if (/^D/.test(a)) return 'diode';
    if (/Cristal/.test(n)) return 'xtal';
    if (/^C/.test(a)) return 'cap';
    if (/^R/.test(a)) return 'res';
    if (/^J1/.test(a)) return 'usb';
    if (/^J4/.test(a)) return 'lcd';
    if (/^J3/.test(a)) return 'edge';
    if (/^J/.test(a)) return 'mod';
    if (/^SW/.test(a)) return 'sw';
    if (/^LS/.test(a)) return 'spk';
    if (/^BT/.test(a)) return 'bat';
    return 'mod';
  }
  const MPN = /^(RP2040|W25Q128JVSIQ|FM25V02A|AP2112K-3\.3|MCP73831T-2ACI|PAM8302AAD|USBLC6-2SC6|AO3401A|AO3400A|SS14)$/;
  function bomQuery(r) {
    let v = clean(r[1]).replace(/\s*\/.*$/, '');
    if (/^[CR]/.test(r[0]) && !/^Cristal/.test(r[1])) {
      v = v.replace(/\s*kΩ/, 'k').replace(/\s*Ω/, ' ohm').replace(/\s*µF/, 'uF');
      return (v + ' ' + clean(r[2]) + (/^R/.test(r[0]) ? ' resistor' : ' capacitor')).replace(/\s+/g, ' ');
    }
    if (/Cristal/.test(r[1])) return clean(r[1]).replace('Cristal ', '') + ' crystal ' + clean(r[2]);
    return v;
  }
  const generic = r => r[2] === '—' || /^(LS|M\d|BT|J3|J4|SW)/.test(r[0]);

  /* preços de referência pesquisados em 2026-12-03 (1 unidade, moeda da loja; indicativos, mudam sem aviso) */
  const REF = {
    b0: [67.5, 'EUR', 'Pine64 EU (Pinecil V2)', 'https://pine64eu.com/product/pinecil-smart-mini-portable-soldering-iron/'],
    e0: [13.99, 'EUR', 'AZ-Delivery', 'https://www.az-delivery.de/en/products/saleae-logic-analyzer'],
    e4: [12.2, 'EUR', 'BerryBase', 'https://www.berrybase.at/en/raspberry-pi-debug-probe'],
    p0: [4.1, 'EUR', 'BerryBase', 'https://www.berrybase.de/en/raspberry-pi/raspberry-pi-microcontroller/boards/'],
    p1: [9.99, 'USD', 'Amazon.com (módulo 2,4" ST7789)', 'https://www.amazon.com/Touch-Display-Arduino-ESP32-ESP8266/dp/B0H4PF71KM'],
    p3: [3.95, 'USD', 'Adafruit (PAM8302)', 'https://www.adafruit.com/product/2130'],
    x0: [1.0969, 'USD', 'LCSC (RP2040)', 'https://www.lcsc.com/product-image/C2040.html'],
    x1: [2.2761, 'USD', 'LCSC (W25Q128JVSIQ)', 'https://www.lcsc.com/es/category/1288.html'],
    x2: [0.1685, 'USD', 'LCSC (mín. 5 un.)', 'https://www.lcsc.com/product-detail/_Diodes-Incorporated-_C51118.html'],
    x3: [0.7791, 'USD', 'LCSC', 'https://www.lcsc.com/category/1616.html'],
    x7: [0.0801, 'USD', 'LCSC (mín. 5 un.)', 'https://www.lcsc.com/product-image/C20917.html'],
    x8: [0.1218, 'USD', 'LCSC (mín. 5 un.)', 'https://www.lcsc.com/product-detail/C83852.html'],
    x9: [0.1218, 'USD', 'LCSC (mín. 5 un.)', 'https://www.lcsc.com/product-detail/C83852.html'],
    c0: [2.2761, 'USD', 'LCSC (W25Q128JVSIQ)', 'https://www.lcsc.com/es/category/1288.html']
  };
  /* itens: {id, pack, ico, name, note, qty, q, part(bool), mpn, ref, pkg} */
  const items = [];
  bench.forEach((x, i) => items.push({ id: 'b' + i, pack: 'bench', ico: x[0], name: x[1], note: x[2], n: 1, q: x[3], part: false }));
  bench2.forEach((x, i) => items.push({ id: 'e' + i, pack: 'bench2', ico: x[0], name: x[1], note: x[2], n: 1, q: x[3], part: false }));
  proto.forEach((x, i) => items.push({ id: 'p' + i, pack: 'proto', ico: x[0], name: x[1], note: x[2], n: x[4], q: x[3], part: false }));
  const addBom = (list, pack, pre) => list.forEach((r, i) => items.push({ id: pre + i, pack, ico: icoFor(r), name: clean(r[1]) + (r[2] !== '—' ? ' · ' + clean(r[2]) : ''), note: r[4] + ' (' + r[0] + ')', n: r[3], q: bomQuery(r), part: !generic(r), mpn: MPN.test(clean(r[1])) ? clean(r[1]) : '', ref: r[0], pkg: clean(r[2]) }));
  addBom(window.BOM.main, 'pixel', 'x');
  addBom(window.BOM.cart, 'cart', 'c');

  const PACKS = [
    ['bench', 'Bancada essencial', 'Ferramentas de que precisas desde o primeiro módulo.', 1, 0],
    ['proto', 'Protótipo em breadboard', 'Montas a consola sem soldar nada: Pico, ecrã, botões e som.', 1, 0],
    ['pixel', 'Placa PIXEL‑1 (lista final)', 'Componentes da placa principal do projeto final, a multiplicar pelo número de consolas.', 1, 1],
    ['cart', 'Cartuchos', 'Flash e FRAM de cada cartucho, a multiplicar pelo número de cartuchos.', 1, 2],
    ['bench2', 'Bancada avançada (opcional)', 'Só quando passares à placa SMD e ao depurar a sério.', 0, 0]
  ];
  const st = { sel: {}, have: {}, price: {}, rate: '', boards: 1, carts: 2, cstore: 'lcsc', ostore: 'ali' };

  const STORES = {
    lcsc: ['LCSC', q => 'https://www.lcsc.com/search?q=' + q],
    mouser: ['Mouser', q => 'https://www.mouser.com/c/?q=' + q],
    digikey: ['DigiKey', q => 'https://www.digikey.com/en/products/result?keywords=' + q],
    ali: ['AliExpress', q => 'https://www.aliexpress.com/wholesale?SearchText=' + q],
    amazon: ['Amazon', q => 'https://www.amazon.es/s?k=' + q]
  };
  const eur = n => n.toLocaleString('pt-PT', { style: 'currency', currency: 'EUR' });
  const mult = it => it.pack === 'pixel' ? st.boards : it.pack === 'cart' ? st.carts : 1;
  const qty = it => it.n * mult(it);
  const todo = () => items.filter(it => st.sel[it.id] && !st.have[it.id]);
  /* preço unitário: o que escreveste (em €) ou a referência pesquisada */
  function unit(it) {
    const t = st.price[it.id];
    if (t !== undefined && t !== '' && !isNaN(parseFloat(t))) return { v: parseFloat(t), cur: 'EUR', own: true };
    const r = REF[it.id]; return r ? { v: r[0], cur: r[1], own: false } : null;
  }

  function rowHTML(it) {
    const store = it.part ? st.cstore : st.ostore;
    const q = enc(it.q);
    const others = (it.part ? ['lcsc', 'mouser', 'digikey'] : ['ali', 'amazon']).filter(k => k !== store)
      .map(k => `<a href="${STORES[k][1](q)}" target="_blank" rel="noopener">${STORES[k][0]}</a>`).join(' · ');
    return `<div class="shop-row mat-row" data-row="${it.id}"><div class="mat-ico">${icon(it.ico)}</div><div class="mat-info"><b>${esc(it.name)}</b><span class="mat-note">${esc(it.note)}</span><span class="mono mat-q" data-q="${it.id}"></span></div>
      <div class="mat-act"><a class="btn primary" href="${STORES[store][1](q)}" target="_blank" rel="noopener">Procurar em ${STORES[store][0]}</a><span class="mat-oth">${others}</span>
      <label class="mat-chk mat-pick"><input type="checkbox" data-sel="${it.id}"${st.sel[it.id] ? ' checked' : ''}> Selecionar</label>
      <label class="mat-chk"><input type="checkbox" data-have="${it.id}"${st.have[it.id] ? ' checked' : ''}> Já tenho</label>
      <label class="mat-chk">€/un. <input type="number" min="0" step="0.01" inputmode="decimal" data-price="${it.id}" value="${st.price[it.id] ?? ''}" placeholder="${REF[it.id] ? 'ref.' : 'opcional'}"></label>
      <span class="mat-ref">${REF[it.id] ? `Ref.: ${REF[it.id][0].toLocaleString('pt-PT', { maximumFractionDigits: 4 })} ${REF[it.id][1] === 'EUR' ? '€' : 'US$'} · <a href="${REF[it.id][3]}" target="_blank" rel="noopener">${esc(REF[it.id][2])}</a>` : 'Sem preço de referência: escreve o teu'}</span></div></div>`;
  }

  function page() {
    const sel = (id, cur, keys) => `<select data-sel="${id}">${keys.map(k => `<option value="${k}"${k === cur ? ' selected' : ''}>${STORES[k][0]}</option>`).join('')}</select>`;
    return `<div class="eyebrow">Capítulo 0 · antes de começar</div><h1>Material e compras</h1>
    <p class="lead">Tudo o que precisas para seguir o curso e construir a PIXEL‑1, por fases, com imagem de cada item e ligações diretas de pesquisa nas lojas.</p>
    <div class="callout warn"><b>O que esta página faz e não faz.</b> Não compra por ti: isso exige a tua conta, morada e pagamento. Prepara a lista, abre a pesquisa certa em cada loja e gera um ficheiro CSV que podes carregar nas ferramentas de lista de materiais (BOM) das lojas. Os preços de referência foram pesquisados a 3 de dezembro de 2026, para 1 unidade, na moeda da loja indicada em cada linha. São indicativos, mudam e não incluem portes nem IVA em todos os casos. Podes escrever o teu preço (em euros), que prevalece. Itens sem referência ficam fora do total até escreveres um preço. As imagens são ilustrações genéricas, não fotografias do produto exato. Confirma sempre o encapsulamento e as características antes de pagar.</div>
    <h2>Como comprar, em 4 passos</h2>
    <ol><li>Escolhe abaixo os packs de que precisas e as lojas preferidas.</li><li>Seleciona cada item que queres comprar (ou o pack inteiro): o total em cima soma ao selecionar. Marca "Já tenho" no que já tens.</li><li>Para componentes, carrega o CSV na ferramenta BOM de <a href="https://www.lcsc.com/bom" target="_blank" rel="noopener">LCSC</a> (aceita .csv e .xlsx, até 800 linhas, exige a coluna da quantidade), <a href="https://www.mouser.com/en/bomtool/" target="_blank" rel="noopener">Mouser</a> ou <a href="https://www.digikey.com/en/resources/bom-manager" target="_blank" rel="noopener">DigiKey</a>.</li><li>Rever cada correspondência (valor, encapsulamento, stock) e só então pagar. Ferramentas e módulos compram‑se pelo botão de cada linha.</li></ol>
    <div class="shop-top"><label>Nº de consolas <input type="number" min="1" max="50" value="${st.boards}" data-n="boards"></label><label>Nº de cartuchos <input type="number" min="1" max="50" value="${st.carts}" data-n="carts"></label>
    <label>Loja de componentes ${sel('cstore', st.cstore, ['lcsc', 'mouser', 'digikey'])}</label><label>Loja de ferramentas e módulos ${sel('ostore', st.ostore, ['ali', 'amazon'])}</label></div>
    <div class="mat-sum"><div class="shop-total" data-sum></div><label class="mat-chk">€ por 1 US$ <input type="number" min="0" step="0.01" inputmode="decimal" data-rate value="${st.rate}" placeholder="ex.: tua taxa"></label></div>
    <div class="shop-top"><button class="btn primary" type="button" data-act="csv">Descarregar CSV (componentes selecionados)</button><button class="btn" type="button" data-act="copycsv">Copiar CSV</button><button class="btn" type="button" data-act="copyall">Copiar lista completa em texto</button></div>
    <textarea class="mat-out" data-out readonly rows="6" hidden aria-label="Lista gerada"></textarea>
    ${PACKS.map(p => `<section class="mat-pack"><h2><label class="mat-chk"><input type="checkbox" data-pack="${p[0]}"> ${p[1]}</label></h2><p class="mat-hint">Marca o título para selecionar o pack inteiro.</p><p class="muted">${p[2]}</p><div class="shop-list" data-list="${p[0]}">${items.filter(i => i.pack === p[0]).map(rowHTML).join('')}</div></section>`).join('')}
    <p class="muted">Origem das listas: módulo "Bancada e ferramentas" e lista de materiais do Projeto final. Os números de peça (MPN) só vão para o CSV quando já estão verificados na lista do projeto; os restantes seguem como descrição e têm de ser confirmados na loja.</p>`;
  }

  function csvText(list) {
    const e = v => '"' + String(v).replace(/"/g, '""') + '"';
    return ['Mfr.#,Description,Quantity,Reference,Package'].concat(list.map(it => [e(it.mpn), e(it.q), qty(it), e(it.ref || ''), e(it.pkg || '')].join(','))).join('\n');
  }
  function plainText() {
    return PACKS.map(p => [p, todo().filter(i => i.pack === p[0])]).filter(x => x[1].length).map(([p, l]) => p[1] + '\n' + l.map(i => `- ${qty(i)}× ${i.name} (${i.q})`).join('\n')).join('\n\n') || 'Nada selecionado.';
  }

  function mount(root) {
    const box = root.querySelector('[data-material]'); if (!box) return;
    box.innerHTML = page();
    const out = box.querySelector('[data-out]');
    function refresh() {
      items.forEach(it => {
        const row = box.querySelector(`[data-row="${it.id}"]`); if (!row) return;
        row.style.opacity = st.have[it.id] ? '.55' : '';
        row.style.borderColor = st.sel[it.id] && !st.have[it.id] ? 'var(--copper)' : '';
        row.querySelector('[data-q]').textContent = '×' + qty(it);
      });
      PACKS.forEach(p => { const c = box.querySelector(`[data-pack="${p[0]}"]`); const l = items.filter(i => i.pack === p[0]); if (c) c.checked = l.every(i => st.sel[i.id]); });
      let eurT = 0, usdT = 0, miss = 0; const td = todo();
      td.forEach(it => { const u = unit(it); if (!u) { miss++; return; } const v = u.v * qty(it); if (u.cur === 'EUR') eurT += v; else usdT += v; });
      const rate = parseFloat(st.rate); let big, extra = '';
      if (usdT && rate > 0) big = eur(eurT + usdT * rate); else { big = eur(eurT); if (usdT) extra = ` + ${usdT.toLocaleString('pt-PT', { style: 'currency', currency: 'USD' })} (indica a taxa para converter)`; }
      box.querySelector('[data-sum]').innerHTML = `<b>${big}</b><span>${td.length} selecionados${extra}${miss ? ` · ${miss} sem preço` : ''}</span>`;
    }
    function rerender() { const y = window.scrollY; box.innerHTML = page(); bind(); refresh(); window.scrollTo(0, y); }
    function show(txt) { out.hidden = false; out.value = txt; out.focus(); out.select(); }
    async function copy(txt) { try { await navigator.clipboard.writeText(txt); out.hidden = true; return true; } catch (e) { show(txt); return false; } }
    function bind() {
      const o = box.querySelector('[data-out]');
      box.querySelectorAll('[data-pack]').forEach(c => c.addEventListener('change', () => { items.filter(i => i.pack === c.dataset.pack).forEach(i => { st.sel[i.id] = c.checked; if (c.checked) st.have[i.id] = false; }); rerender(); }));
      box.querySelectorAll('[data-sel]').forEach(c => c.addEventListener('change', () => { st.sel[c.dataset.sel] = c.checked; if (c.checked) { st.have[c.dataset.sel] = false; const h = box.querySelector(`[data-have="${c.dataset.sel}"]`); if (h) h.checked = false; } refresh(); }));
      box.querySelectorAll('[data-rate]').forEach(c => c.addEventListener('input', () => { st.rate = c.value; refresh(); }));
      box.querySelectorAll('[data-have]').forEach(c => c.addEventListener('change', () => { st.have[c.dataset.have] = c.checked; if (c.checked) { st.sel[c.dataset.have] = false; const h = box.querySelector(`[data-sel="${c.dataset.have}"]`); if (h) h.checked = false; } refresh(); }));
      box.querySelectorAll('[data-price]').forEach(c => c.addEventListener('input', () => { st.price[c.dataset.price] = c.value; refresh(); }));
      box.querySelectorAll('[data-n]').forEach(c => c.addEventListener('input', () => { st[c.dataset.n] = Math.max(1, Math.min(50, parseInt(c.value) || 1)); refresh(); }));
      box.querySelectorAll('[data-sel]').forEach(c => c.addEventListener('change', () => { st[c.dataset.sel] = c.value; rerender(); }));
      box.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', async () => {
        const parts = todo().filter(i => i.part);
        const a = b.dataset.act, old = b.textContent;
        if (!parts.length && a !== 'copyall') { b.textContent = 'Seleciona primeiro componentes'; setTimeout(() => b.textContent = old, 1800); return; }
        if (a === 'csv') {
          try {
            const url = URL.createObjectURL(new Blob(['\ufeff' + csvText(parts)], { type: 'text/csv' }));
            const l = document.createElement('a'); l.href = url; l.download = 'consola-lab-lista-compras.csv'; document.body.appendChild(l); l.click(); l.remove();
            setTimeout(() => URL.revokeObjectURL(url), 2000);
            show(csvText(parts)); b.textContent = 'CSV gerado (também abaixo)';
          } catch (e) { show(csvText(parts)); }
        } else {
          const ok = await copy(a === 'copycsv' ? csvText(parts) : plainText());
          b.textContent = ok ? 'Copiado' : 'Seleciona e copia abaixo';
        }
        setTimeout(() => b.textContent = old, 2200);
      }));
    }
    bind(); refresh();
  }
  window.mountMaterial = mount;
})();
