/* Ferramentas interativas */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const fmt = (n, d = 2) => (isFinite(n) ? Number(n).toLocaleString('pt-PT', { maximumFractionDigits: d }) : '—');
  const num = (v) => parseFloat(String(v).replace(',', '.'));
  const eng = (v, unit) => {
    if (!isFinite(v)) return '—';
    const a = Math.abs(v);
    const p = [[1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n']];
    for (const [f, s] of p) if (a >= f) return fmt(v / f, 3) + ' ' + s + unit;
    return fmt(v * 1e12, 3) + ' p' + unit;
  };
  const E24 = [1.0,1.1,1.2,1.3,1.5,1.6,1.8,2.0,2.2,2.4,2.7,3.0,3.3,3.6,3.9,4.3,4.7,5.1,5.6,6.2,6.8,7.5,8.2,9.1];
  const nextE24 = (r) => { if (!(r > 0)) return NaN; const dec = Math.pow(10, Math.floor(Math.log10(r))); for (const e of E24) if (e * dec >= r - 1e-9) return e * dec; return 10 * dec; };

  const T = {};

  T.ohm = {
    tag: 'Eletricidade', title: 'Lei de Ohm e potência', desc: 'Calcula V, I ou R e a potência dissipada.',
    mount(el) {
      el.innerHTML = `<h3>Calculadora: Lei de Ohm</h3>
      <div class="fields">
        <label class="f">Calcular<select data-k="m"><option value="I">Corrente (I)</option><option value="V">Tensão (V)</option><option value="R">Resistência (R)</option></select></label>
        <label class="f" data-w="V">Tensão (V)<input data-k="V" inputmode="decimal" value="3.3"></label>
        <label class="f" data-w="I">Corrente (mA)<input data-k="I" inputmode="decimal" value="10"></label>
        <label class="f" data-w="R">Resistência (Ω)<input data-k="R" inputmode="decimal" value="330"></label>
      </div><div class="result" aria-live="polite"></div>`;
      const g = (k) => $(`[data-k=${k}]`, el);
      const run = () => {
        const m = g('m').value;
        ['V', 'I', 'R'].forEach(k => { $(`[data-w=${k}]`, el).style.display = k === m ? 'none' : ''; });
        let V = num(g('V').value), I = num(g('I').value) / 1000, R = num(g('R').value);
        if (m === 'I') I = V / R; if (m === 'V') V = I * R; if (m === 'R') R = V / I;
        const P = V * I;
        $('.result', el).innerHTML = `V = <b>${eng(V, 'V')}</b> &nbsp; I = <b>${eng(I, 'A')}</b> &nbsp; R = <b>${eng(R, 'Ω')}</b><br>Potência = <b>${eng(P, 'W')}</b> → ${P <= 0.05 ? 'qualquer SMD 0402/0603 serve' : P <= 0.1 ? 'usa 0805 (1/8 W) ou maior' : P <= 0.125 ? 'usa 1206 (1/4 W)' : P <= 0.25 ? 'usa 1/2 W para ter margem' : 'potência elevada: usa resistência de ' + fmt(Math.ceil(P * 2)) + ' W ou repensa o circuito'}`;
      };
      el.addEventListener('input', run); run();
    }
  };

  T.led = {
    tag: 'Eletricidade', title: 'Resistência para LED', desc: 'Valor comercial (E24) e potência para qualquer LED.',
    mount(el) {
      el.innerHTML = `<h3>Calculadora: resistência para LED</h3>
      <div class="fields">
        <label class="f">Alimentação (V)<input data-k="vcc" inputmode="decimal" value="3.3"></label>
        <label class="f">Cor do LED<select data-k="col"><option value="2.0">Vermelho (~2,0 V)</option><option value="2.1">Amarelo (~2,1 V)</option><option value="2.2">Verde clássico (~2,2 V)</option><option value="3.0">Verde/Azul/Branco (~3,0 V)</option></select></label>
        <label class="f">Corrente (mA)<input data-k="i" inputmode="decimal" value="5"></label>
      </div><div class="result" aria-live="polite"></div>`;
      const run = () => {
        const vcc = num($('[data-k=vcc]', el).value), vf = num($('[data-k=col]', el).value), i = num($('[data-k=i]', el).value) / 1000;
        if (vcc <= vf) { $('.result', el).innerHTML = `<span style="color:var(--bad)">A alimentação tem de ser maior que a queda do LED (${fmt(vf)} V).</span>`; return; }
        const r = (vcc - vf) / i, rs = nextE24(r), ir = (vcc - vf) / rs;
        $('.result', el).innerHTML = `R calculada = ${eng(r, 'Ω')} → valor comercial E24: <b>${eng(rs, 'Ω')}</b><br>Corrente real = ${eng(ir, 'A')} · Potência na resistência = ${eng((vcc - vf) * ir, 'W')}<br><span style="color:var(--muted)">LEDs modernos de alto brilho já são visíveis com 1–2 mA.</span>`;
      };
      el.addEventListener('input', run); run();
    }
  };

  const COLORS = [['Preto', '#1a1a1a'], ['Castanho', '#7a4a21'], ['Vermelho', '#d23a2a'], ['Laranja', '#f0832a'], ['Amarelo', '#f5d33a'], ['Verde', '#2f9a4a'], ['Azul', '#2f6ad2'], ['Violeta', '#8a4ad2'], ['Cinzento', '#8a8a8a'], ['Branco', '#f4f4f4']];
  T.colorcode = {
    tag: 'Componentes', title: 'Código de cores', desc: 'Descodifica resistências de 4 bandas visualmente.',
    mount(el) {
      const opt = (sel, list) => list.map(([n], i) => `<option value="${i}" ${i === sel ? 'selected' : ''}>${n}</option>`).join('');
      const mult = COLORS.slice(0, 7).concat([['Dourado (×0,1)', '#c9a33a']]);
      el.innerHTML = `<h3>Código de cores (4 bandas)</h3>
      <svg class="resistor-svg" viewBox="0 0 420 80" role="img" aria-label="Resistência">
        <path d="M0 40 H90 M330 40 H420" stroke="var(--muted)" stroke-width="4"/>
        <rect x="90" y="14" width="240" height="52" rx="22" fill="#d9c49a"/>
        <rect data-b="0" x="130" y="14" width="18" height="52"/><rect data-b="1" x="165" y="14" width="18" height="52"/>
        <rect data-b="2" x="200" y="14" width="18" height="52"/><rect data-b="3" x="280" y="14" width="18" height="52" fill="#c9a33a"/>
      </svg>
      <div class="fields">
        <label class="f">1ª banda<select data-k="0">${opt(1, COLORS.slice(1))}</select></label>
        <label class="f">2ª banda<select data-k="1">${opt(0, COLORS)}</select></label>
        <label class="f">Multiplicador<select data-k="2">${opt(2, mult)}</select></label>
        <label class="f">Tolerância<select data-k="3"><option value="5">Dourado ±5%</option><option value="10">Prateado ±10%</option><option value="1">Castanho ±1%</option></select></label>
      </div><div class="result" aria-live="polite"></div>`;
      const run = () => {
        const a = +$('[data-k="0"]', el).value + 1, b = +$('[data-k="1"]', el).value, m = +$('[data-k="2"]', el).value, t = $('[data-k="3"]', el).value;
        const mf = m === 7 ? 0.1 : Math.pow(10, m);
        const v = (a * 10 + b) * mf;
        $('[data-b="0"]', el).setAttribute('fill', COLORS[a][1]);
        $('[data-b="1"]', el).setAttribute('fill', COLORS[b][1]);
        $('[data-b="2"]', el).setAttribute('fill', m === 7 ? '#c9a33a' : COLORS[m][1]);
        $('[data-b="3"]', el).setAttribute('fill', t === '5' ? '#c9a33a' : t === '10' ? '#c0c0c0' : COLORS[1][1]);
        $('.result', el).innerHTML = `Valor: <b>${eng(v, 'Ω')}</b> ±${t}% &nbsp;→ entre ${eng(v * (1 - t / 100), 'Ω')} e ${eng(v * (1 + t / 100), 'Ω')}`;
      };
      el.addEventListener('input', run); run();
    }
  };

  T.bin = {
    tag: 'Digital', title: 'Binário · Hex · Decimal', desc: 'Clica nos bits e vê o valor em todas as bases.',
    mount(el) {
      el.innerHTML = `<h3>Conversor de bases (1 byte)</h3><p style="color:var(--muted);font-size:.9rem">Clica nos bits para os ligar/desligar, ou escreve um número.</p>
      <div class="bits" data-bits></div>
      <div class="fields"><label class="f">Decimal<input data-k="d" inputmode="numeric" value="165"></label><label class="f">Hexadecimal<input data-k="h" value="A5"></label></div>
      <div class="result" aria-live="polite"></div>`;
      let v = 165;
      const bits = $('[data-bits]', el);
      const draw = (src) => {
        bits.innerHTML = Array.from({ length: 8 }, (_, i) => { const b = 7 - i, on = (v >> b) & 1; return `<button class="bit ${on ? 'hi' : ''}" data-b="${b}" aria-pressed="${!!on}"><i>b${b}</i>${on}</button>`; }).join('');
        if (src !== 'd') $('[data-k=d]', el).value = v;
        if (src !== 'h') $('[data-k=h]', el).value = v.toString(16).toUpperCase().padStart(2, '0');
        $('.result', el).innerHTML = `0b<b>${v.toString(2).padStart(8, '0')}</b> = 0x<b>${v.toString(16).toUpperCase().padStart(2, '0')}</b> = <b>${v}</b>`;
      };
      bits.addEventListener('click', e => { const b = e.target.closest('[data-b]'); if (!b) return; v ^= 1 << +b.dataset.b; draw(); });
      $('[data-k=d]', el).addEventListener('input', e => { const n = parseInt(e.target.value, 10); if (n >= 0 && n <= 255) { v = n; draw('d'); } });
      $('[data-k=h]', el).addEventListener('input', e => { const n = parseInt(e.target.value, 16); if (n >= 0 && n <= 255) { v = n; draw('h'); } });
      draw();
    }
  };

  T.gates = {
    tag: 'Digital', title: 'Simulador de portas lógicas', desc: 'AND, OR, NAND, NOR, XOR e NOT com tabela de verdade.',
    mount(el) {
      const F = { AND: (a, b) => a & b, OR: (a, b) => a | b, NAND: (a, b) => 1 - (a & b), NOR: (a, b) => 1 - (a | b), XOR: (a, b) => a ^ b, NOT: (a) => 1 - a };
      el.innerHTML = `<h3>Portas lógicas</h3>
      <div class="gate-ui"><label class="f" style="min-width:140px">Porta<select data-k="g">${Object.keys(F).map(k => `<option>${k}</option>`).join('')}</select></label>
      <button class="toggle" data-in="a">A = 0</button><button class="toggle" data-in="b">B = 0</button>
      <span class="mono" style="color:var(--muted)">→ saída</span><span class="led" data-led aria-label="saída"></span><b class="mono" data-out>0</b></div>
      <div class="tbl-wrap" style="max-width:340px;margin-top:14px"><table data-tt></table></div>`;
      let a = 0, b = 0;
      const run = () => {
        const g = $('[data-k=g]', el).value, f = F[g], o = f(a, b);
        $('[data-in=a]', el).textContent = `A = ${a}`; $('[data-in=a]', el).classList.toggle('on', !!a);
        const bb = $('[data-in=b]', el); bb.textContent = `B = ${b}`; bb.classList.toggle('on', !!b); bb.style.display = g === 'NOT' ? 'none' : '';
        $('[data-led]', el).classList.toggle('on', !!o); $('[data-out]', el).textContent = o;
        const rows = g === 'NOT' ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]];
        $('[data-tt]', el).innerHTML = `<tr><th>A</th>${g === 'NOT' ? '' : '<th>B</th>'}<th>${g}</th></tr>` + rows.map(r => `<tr style="${(r[0] === a && (g === 'NOT' || r[1] === b)) ? 'background:var(--surface2)' : ''}"><td>${r[0]}</td>${g === 'NOT' ? '' : `<td>${r[1]}</td>`}<td><b>${f(r[0], r[1])}</b></td></tr>`).join('');
      };
      el.addEventListener('click', e => { const t = e.target.closest('[data-in]'); if (!t) return; if (t.dataset.in === 'a') a ^= 1; else b ^= 1; run(); });
      el.addEventListener('input', run); run();
    }
  };

  T.nespad = {
    tag: 'Comandos', title: 'Simulador do comando NES', desc: 'Carrega botões e vê o protocolo LATCH/CLOCK/DATA bit a bit.',
    mount(el) {
      const names = ['A', 'B', 'Select', 'Start', 'Cima', 'Baixo', 'Esq.', 'Dir.'];
      el.innerHTML = `<h3>Simulador: comando NES (shift register 4021)</h3>
      <p style="color:var(--muted);font-size:.9rem">1) Carrega nos botões. 2) Carrega em "Latch" para capturar. 3) Avança o "Clock" e vê cada bit a sair em DATA.</p>
      <div class="pad-ui" data-pad>${names.map((n, i) => `<button data-i="${i}" aria-pressed="false">${n}</button>`).join('')}</div>
      <div class="cta-row" style="margin-top:12px"><button class="btn sm" data-act="latch">⤓ Latch</button><button class="btn sm" data-act="clock">→ Clock</button><button class="btn sm" data-act="auto">▶ Leitura completa</button></div>
      <div style="margin-top:14px" class="bits" data-reg></div>
      <svg data-wave viewBox="0 0 640 150" width="100%" style="margin-top:12px;max-width:640px" role="img" aria-label="Diagrama temporal"></svg>
      <div class="result" data-res aria-live="polite"></div>`;
      const pressed = new Array(8).fill(false);
      let reg = null, pos = 0, read = 0, history = [];
      const draw = () => {
        $('[data-reg]', el).innerHTML = Array.from({ length: 8 }, (_, i) => {
          const val = reg ? reg[i] : (pressed[i] ? 0 : 1);
          return `<div class="bit ${val ? 'hi' : 'lo'} ${reg && i === pos ? 'cur' : ''}"><i>${names[i]}</i>${val}</div>`;
        }).join('');
        // waveform
        const W = 640, x0 = 60, step = (W - x0 - 10) / 9;
        let latch = `M${x0} 30 H${x0 + 8} V12 H${x0 + 22} V30 H${W - 10}`;
        let clk = `M${x0} 75`; for (let i = 1; i < 8; i++) { const x = x0 + step * i + 20; clk += ` H${x} V57 H${x + step / 2} V75`; } clk += ` H${W - 10}`;
        let data = `M${x0} 120`;
        history.forEach((b, i) => { const x = x0 + step * i + 20; data += ` H${x} V${b ? 102 : 132}`; });
        data += ` H${x0 + step * Math.max(history.length, 0) + 20}`;
        $('[data-wave]', el).innerHTML = `<g class="svg-m"><text x="0" y="26">LATCH</text><text x="0" y="71">CLOCK</text><text x="0" y="122">DATA</text></g>
          <path d="${latch}" class="svg-cu"/><path d="${clk}" class="svg-cu" style="stroke:var(--gold)"/><path d="${data}" class="svg-cu" style="stroke:var(--info)"/>
          ${history.map((b, i) => `<text class="svg-m" x="${x0 + step * i + 20 + step / 2}" y="146" text-anchor="middle">${names[i]}</text>`).join('')}`;
        const st = [];
        for (let i = 0; i < 8; i++) if ((read >> i) & 1) st.push(names[i]);
        $('[data-res]', el).innerHTML = reg ? `Bits lidos: ${pos}/8 · byte = 0x<b>${read.toString(16).toUpperCase().padStart(2, '0')}</b> (bit=1 → premido, após inverter)<br>Botões detetados: <b>${st.join(', ') || 'nenhum'}</b>` : 'Ainda sem latch: o 4021 está a seguir os botões em tempo real (premido = 0).';
      };
      $('[data-pad]', el).addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; const i = +b.dataset.i; pressed[i] = !pressed[i]; b.classList.toggle('on', pressed[i]); b.setAttribute('aria-pressed', pressed[i]); if (!reg) draw(); });
      const latch = () => { reg = pressed.map(p => (p ? 0 : 1)); pos = 0; read = 0; history = []; draw(); };
      const clock = () => { if (!reg) latch(); if (pos >= 8) return; const bit = reg[pos]; history.push(bit); if (!bit) read |= 1 << pos; pos++; draw(); };
      let timer = null;
      el.addEventListener('click', e => {
        const a = e.target.closest('[data-act]'); if (!a) return;
        if (a.dataset.act === 'latch') latch();
        if (a.dataset.act === 'clock') clock();
        if (a.dataset.act === 'auto') { clearInterval(timer); latch(); timer = setInterval(() => { clock(); if (pos >= 8) clearInterval(timer); }, 280); }
      });
      draw();
    }
  };

  T.framebuffer = {
    tag: 'Vídeo', title: 'Memória e largura de banda de vídeo', desc: 'Quanta RAM ocupa o framebuffer e quantos FPS o SPI permite.',
    mount(el) {
      el.innerHTML = `<h3>Calculadora de framebuffer</h3>
      <div class="fields">
        <label class="f">Resolução<select data-k="res"><option value="320x240">320×240</option><option value="240x240">240×240</option><option value="160x144">160×144 (Game Boy)</option><option value="256x240">256×240 (NES)</option><option value="128x64">128×64 OLED</option></select></label>
        <label class="f">Bits por pixel<select data-k="bpp"><option value="16">16 (RGB565)</option><option value="8">8 (paleta)</option><option value="4">4</option><option value="2">2</option><option value="1">1</option></select></label>
        <label class="f">Buffers<select data-k="nb"><option value="1">1</option><option value="2">2 (duplo)</option></select></label>
        <label class="f">SPI (MHz) — ST7789V2/V3 até 62,5; ST7789V ~15<input data-k="spi" inputmode="decimal" value="62.5"></label>
        <label class="f">RAM do MCU (KB)<input data-k="ram" inputmode="numeric" value="264"></label>
      </div><div class="result" aria-live="polite"></div>`;
      const run = () => {
        const [w, h] = $('[data-k=res]', el).value.split('x').map(Number), bpp = +$('[data-k=bpp]', el).value, nb = +$('[data-k=nb]', el).value;
        const spi = num($('[data-k=spi]', el).value) * 1e6, ram = num($('[data-k=ram]', el).value) * 1024;
        const bytes = w * h * bpp / 8, tot = bytes * nb, pct = tot / ram * 100;
        const sendBits = w * h * 16; // o ecrã recebe sempre RGB565
        const tms = sendBits / spi * 1000, fps = 1000 / tms;
        $('.result', el).innerHTML = `Framebuffer: <b>${fmt(bytes, 0)} bytes</b> (${fmt(bytes / 1024, 1)} KB) × ${nb} = <b>${fmt(tot / 1024, 1)} KB</b><br>
          Ocupa <b style="color:${pct > 80 ? 'var(--bad)' : pct > 50 ? 'var(--warn)' : 'var(--ok)'}">${fmt(pct, 0)}%</b> da RAM ${pct > 100 ? '— não cabe!' : ''}<br>
          Envio para ecrã SPI (RGB565): ${fmt(tms, 1)} ms por frame → máximo teórico <b>${fmt(fps, 0)} FPS</b>${fps < 60 ? ' (abaixo de 60: usa dirty rectangles ou interface paralela)' : ''}`;
      };
      el.addEventListener('input', run); run();
    }
  };

  T.synth = {
    tag: 'Áudio', title: 'Sintetizador chiptune', desc: 'Ouve as ondas quadrada, triangular e ruído das consolas de 8 bits.',
    mount(el) {
      el.innerHTML = `<h3>Sintetizador chiptune</h3>
      <div class="fields">
        <label class="f">Canal<select data-k="w"><option value="square">Quadrada (melodia)</option><option value="pulse25">Pulso 25%</option><option value="triangle">Triangular (baixo)</option><option value="noise">Ruído (percussão)</option></select></label>
        <label class="f">Nota base<select data-k="n"><option value="261.63">Dó 4</option><option value="329.63">Mi 4</option><option value="392">Sol 4</option><option value="130.81">Dó 3</option></select></label>
        <label class="f">Volume<input type="range" data-k="v" min="0" max="100" value="30"></label>
      </div>
      <canvas data-c width="640" height="110" style="width:100%;max-width:640px;height:110px;background:var(--bg2);border:1px solid var(--line);border-radius:8px"></canvas>
      <div class="cta-row"><button class="btn sm primary" data-p="note">▶ Nota</button><button class="btn sm" data-p="arp">▶ Arpejo</button><button class="btn sm" data-p="jingle">▶ Jingle "moeda"</button></div>`;
      let ctx = null;
      const shapeOf = (w, t) => {
        const ph = t % 1;
        if (w === 'square') return ph < 0.5 ? 1 : -1;
        if (w === 'pulse25') return ph < 0.25 ? 1 : -1;
        if (w === 'triangle') return ph < 0.5 ? 4 * ph - 1 : 3 - 4 * ph;
        return Math.random() * 2 - 1;
      };
      const drawWave = () => {
        const c = $('[data-c]', el), g = c.getContext('2d'), w = $('[data-k=w]', el).value;
        const css = getComputedStyle(document.documentElement);
        g.clearRect(0, 0, c.width, c.height);
        g.strokeStyle = css.getPropertyValue('--line').trim(); g.beginPath(); g.moveTo(0, 55); g.lineTo(640, 55); g.stroke();
        g.strokeStyle = css.getPropertyValue('--copper').trim(); g.lineWidth = 2; g.beginPath();
        for (let x = 0; x <= 640; x += w === 'noise' ? 4 : 1) { const y = 55 - shapeOf(w, x / 160) * 40; x ? g.lineTo(x, y) : g.moveTo(x, y); }
        g.stroke();
      };
      const play = (freqs, dur = 0.18) => {
        try {
          ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
          if (ctx.state === 'suspended') ctx.resume();
          const w = $('[data-k=w]', el).value, vol = +$('[data-k=v]', el).value / 100 * 0.4;
          let t = ctx.currentTime + 0.02;
          freqs.forEach(f => {
            const gain = ctx.createGain(); gain.gain.setValueAtTime(vol, t); gain.gain.exponentialRampToValueAtTime(0.0008, t + dur);
            gain.connect(ctx.destination);
            let src;
            if (w === 'noise') {
              const len = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
              let lfsr = 1, hold = Math.max(1, Math.round(ctx.sampleRate / (f * 8))), cur = 1;
              for (let i = 0; i < len; i++) { if (i % hold === 0) { const bit = (lfsr ^ (lfsr >> 1)) & 1; lfsr = (lfsr >> 1) | (bit << 14); cur = lfsr & 1 ? 1 : -1; } d[i] = cur; }
              src = ctx.createBufferSource(); src.buffer = buf;
            } else {
              src = ctx.createOscillator(); src.frequency.value = f;
              if (w === 'pulse25') {
                const n = 32, re = new Float32Array(n), im = new Float32Array(n);
                for (let k = 1; k < n; k++) { re[k] = 0; im[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * 0.25); }
                src.setPeriodicWave(ctx.createPeriodicWave(re, im));
              } else src.type = w;
            }
            src.connect(gain); src.start(t); src.stop(t + dur + 0.02); t += dur;
          });
        } catch (e) { /* áudio indisponível */ }
      };
      el.addEventListener('input', drawWave);
      el.addEventListener('click', e => {
        const b = e.target.closest('[data-p]'); if (!b) return;
        const f = num($('[data-k=n]', el).value);
        if (b.dataset.p === 'note') play([f], 0.5);
        if (b.dataset.p === 'arp') play([f, f * 1.26, f * 1.5, f * 2, f * 1.5, f * 1.26, f], 0.12);
        if (b.dataset.p === 'jingle') play([987.77, 1318.51], 0.12);
      });
      drawWave();
    }
  };

  T.trace = {
    tag: 'PCB', title: 'Largura de pista (IPC‑2221)', desc: 'Que largura precisa uma pista para a corrente que leva.',
    mount(el) {
      el.innerHTML = `<h3>Calculadora de largura de pista (IPC‑2221)</h3>
      <div class="fields">
        <label class="f">Corrente (A)<input data-k="i" inputmode="decimal" value="1"></label>
        <label class="f">Cobre<select data-k="oz"><option value="1">1 oz (35 µm)</option><option value="2">2 oz (70 µm)</option><option value="0.5">0,5 oz (18 µm)</option></select></label>
        <label class="f">Aumento de temperatura (°C)<input data-k="dt" inputmode="decimal" value="10"></label>
        <label class="f">Camada<select data-k="l"><option value="ext">Externa</option><option value="int">Interna</option></select></label>
      </div><div class="result" aria-live="polite"></div>`;
      const run = () => {
        const i = num($('[data-k=i]', el).value), oz = num($('[data-k=oz]', el).value), dt = num($('[data-k=dt]', el).value), k = $('[data-k=l]', el).value === 'ext' ? 0.048 : 0.024;
        const area = Math.pow(i / (k * Math.pow(dt, 0.44)), 1 / 0.725); // mil²
        const wMil = area / (oz * 1.378), wMm = wMil * 0.0254;
        $('.result', el).innerHTML = `Largura mínima: <b>${fmt(wMm, 3)} mm</b> (${fmt(wMil, 1)} mil)<br>Recomendado: ${fmt(Math.max(0.2, Math.ceil(wMm * 1.5 * 20) / 20), 2)} mm (margem de 50%, mínimo 0,2 mm)<br><span style="color:var(--muted)">Estimativa conservadora. Para correntes &gt; 3 A, consulta IPC‑2152 ou usa zonas de cobre.</span>`;
      };
      el.addEventListener('input', run); run();
    }
  };

  T.battery = {
    tag: 'Alimentação', title: 'Autonomia da bateria', desc: 'Estima as horas de jogo a partir dos consumos.',
    mount(el) {
      const items = [['RP2040 a 133 MHz (ambos os núcleos)', 30, true], ['Ecrã ST7789 (lógica)', 8, true], ['Retroiluminação', 0, true], ['Áudio (média, volume médio)', 40, true], ['Motor de vibração (média)', 10, false], ['Flash do cartucho (leituras)', 5, true], ['Wi‑Fi ativo (ESP32)', 120, false]];
      el.innerHTML = `<h3>Calculadora de autonomia</h3>
      <div class="fields"><label class="f">Bateria (mAh)<input data-k="cap" inputmode="numeric" value="1200"></label>
      <label class="f">Retroiluminação (%)<input type="range" data-k="bl" min="10" max="100" value="60"></label>
      <label class="f">Eficiência do regulador (%)<input data-k="eff" inputmode="numeric" value="80"></label></div>
      <ul class="checklist">${items.map(([n, ma, on], i) => `<li><input type="checkbox" data-i="${i}" ${on ? 'checked' : ''} aria-label="${n}"><span style="flex:1">${n}</span><span class="mono" data-ma="${i}">${ma} mA</span></li>`).join('')}</ul>
      <div class="result" aria-live="polite"></div>`;
      const run = () => {
        const bl = +$('[data-k=bl]', el).value; items[2][1] = Math.round(80 * bl / 100); $('[data-ma="2"]', el).textContent = items[2][1] + ' mA';
        let tot = 0; items.forEach((it, i) => { if ($(`[data-i="${i}"]`, el).checked) tot += it[1]; });
        const cap = num($('[data-k=cap]', el).value), eff = num($('[data-k=eff]', el).value) / 100;
        const usable = cap * 0.9 * eff; // 90% capacidade útil
        const h = usable / tot;
        $('.result', el).innerHTML = `Consumo total: <b>${tot} mA</b> a 3,3 V<br>Autonomia estimada: <b>${fmt(h, 1)} h</b> (${fmt(h * 60, 0)} min)<br><span style="color:var(--muted)">Considera 90% da capacidade nominal útil e a eficiência do regulador. Com um LDO a eficiência média ronda 75–85%.</span>`;
      };
      el.addEventListener('input', run); el.addEventListener('change', run); run();
    }
  };

  T.memmap = {
    tag: 'Cartuchos', title: 'Mapa de memória interativo', desc: 'Escreve um endereço e descobre que chip responde.',
    mount(el) {
      const R = [
        [0x0000, 0x07FF, 'RAM interna (2 KB)', 'var(--info)', 'Variáveis do jogo, pilha do CPU'],
        [0x0800, 0x1FFF, 'Espelhos da RAM', 'var(--faint)', 'Descodificação incompleta: os mesmos 2 KB repetem-se'],
        [0x2000, 0x3FFF, 'Registos de vídeo (PPU)', 'var(--ok)', 'Controlo, scroll, endereço e dados de VRAM'],
        [0x4000, 0x401F, 'Áudio e comandos', 'var(--warn)', '$4016/$4017 = portas dos comandos'],
        [0x4020, 0x5FFF, 'Expansão do cartucho', 'var(--line2)', 'Raramente usado'],
        [0x6000, 0x7FFF, 'SRAM do cartucho (saves)', 'var(--gold)', '8 KB, muitas vezes com pilha'],
        [0x8000, 0xFFFF, 'ROM do cartucho (PRG)', 'var(--copper)', '32 KB; mapper troca bancos aqui. Vetores em $FFFA–$FFFF']
      ];
      el.innerHTML = `<h3>Mapa de memória (estilo NES, 64 KB)</h3>
      <div class="sim"><div class="memmap" data-map style="flex:1;min-width:260px"></div>
      <div style="flex:1;min-width:240px"><label class="f">Endereço (hex)<input data-k="a" value="FFFC" maxlength="4"></label>
      <div class="result" style="margin-top:10px" aria-live="polite"></div></div></div>`;
      const h = (n) => '$' + n.toString(16).toUpperCase().padStart(4, '0');
      const run = () => {
        const a = parseInt($('[data-k=a]', el).value, 16);
        const idx = R.findIndex(r => a >= r[0] && a <= r[1]);
        $('[data-map]', el).innerHTML = R.slice().reverse().map((r, i) => { const j = R.length - 1 - i; return `<div style="border-left:4px solid ${r[3]};${j === idx ? 'background:var(--surface2);border-color:' + r[3] : ''}"><span>${r[2]}</span><span style="color:var(--muted)">${h(r[0])}–${h(r[1])}</span></div>`; }).join('');
        if (isNaN(a) || a > 0xFFFF || idx < 0) { $('.result', el).innerHTML = 'Escreve um endereço entre 0000 e FFFF.'; return; }
        const r = R[idx], bits = a.toString(2).padStart(16, '0');
        $('.result', el).innerHTML = `${h(a)} → <b>${r[2]}</b><br>${r[4]}<br>Binário: ${bits.slice(0, 4)} ${bits.slice(4, 8)} ${bits.slice(8, 12)} ${bits.slice(12)}<br>A15 = ${bits[0]}, A14 = ${bits[1]}, A13 = ${bits[2]}${idx === 0 || idx === 1 ? `<br>Endereço físico na RAM: ${h(a & 0x07FF)}` : ''}`;
      };
      el.addEventListener('input', run); run();
    }
  };

  T.bank = {
    tag: 'Cartuchos', title: 'Simulador de bank switching', desc: 'Vê como um mapper UxROM troca bancos de 16 KB.',
    mount(el) {
      el.innerHTML = `<h3>Simulador de mapper UxROM (128 KB = 8 bancos de 16 KB)</h3>
      <p style="color:var(--muted);font-size:.9rem">A janela $8000–$BFFF mostra o banco selecionado; $C000–$FFFF mostra sempre o último banco (7), onde vive o código de arranque.</p>
      <div class="fields"><label class="f">Escrever em $8000 (banco)<input type="range" data-k="b" min="0" max="7" value="0"></label>
      <label class="f">Endereço lido pelo CPU (hex)<input data-k="a" value="9234" maxlength="4"></label></div>
      <div class="mono" style="font-size:.8rem;color:var(--muted)">ROM física do cartucho:</div>
      <div class="bank-grid" data-g></div>
      <div class="result" style="margin-top:12px" aria-live="polite"></div>`;
      const run = () => {
        const b = +$('[data-k=b]', el).value, a = parseInt($('[data-k=a]', el).value, 16);
        let bank = null, off = null;
        if (a >= 0x8000 && a <= 0xBFFF) { bank = b; off = a - 0x8000; } else if (a >= 0xC000 && a <= 0xFFFF) { bank = 7; off = a - 0xC000; }
        $('[data-g]', el).innerHTML = Array.from({ length: 8 }, (_, i) => `<div class="bank ${i === bank ? 'sel' : ''}" style="${i === b && i !== bank ? 'box-shadow:inset 0 0 0 2px var(--copper)' : ''}${i === 7 && i !== bank ? ';border-style:dashed' : ''}">B${i}<br>${(i * 16)}K</div>`).join('');
        const phys = bank !== null ? bank * 0x4000 + off : null;
        $('.result', el).innerHTML = `Registo do mapper = <b>${b}</b> → linhas A14–A16 da ROM = ${b.toString(2).padStart(3, '0')}<br>` +
          (phys !== null ? `CPU lê $${a.toString(16).toUpperCase()} → banco <b>${bank}</b>, offset $${off.toString(16).toUpperCase().padStart(4, '0')} → endereço físico na ROM: <b>$${phys.toString(16).toUpperCase().padStart(5, '0')}</b>` : 'Esse endereço não está na zona da ROM ($8000–$FFFF).');
      };
      el.addEventListener('input', run); run();
    }
  };

  /* ===== Fase 2: novos simuladores ===== */
  T.circuito = {
    tag: 'Eletricidade', title: 'Simulador de circuitos', desc: 'Série, paralelo e divisor de tensão com tensões e correntes.',
    mount(el) {
      el.innerHTML = `<h3>Simulador: resistências em série, paralelo e divisor</h3>
      <div class="fields">
        <label class="f">Circuito<select data-k="m"><option value="s">Série</option><option value="p">Paralelo</option><option value="d">Divisor de tensão</option></select></label>
        <label class="f">Fonte (V)<input data-k="v" inputmode="decimal" value="3.3"></label>
        <label class="f">R1 (Ω)<input data-k="r1" inputmode="decimal" value="1000"></label>
        <label class="f">R2 (Ω)<input data-k="r2" inputmode="decimal" value="2200"></label>
        <label class="f" data-w="load">Carga no divisor (Ω, 0 = sem)<input data-k="rl" inputmode="decimal" value="0"></label>
      </div><div data-s class="sim-svg"></div><div class="result" aria-live="polite"></div>`;
      const g = k => num($(`[data-k=${k}]`, el).value);
      const box = (x, y, w, h, l) => `<rect class="svg-box" x="${x}" y="${y}" width="${w}" height="${h}" rx="5"/><text class="svg-m" x="${x + w / 2}" y="${y + h / 2 + 4}" text-anchor="middle">${l}</text>`;
      const run = () => {
        const m = $('[data-k=m]', el).value, V = g('v'), r1 = g('r1'), r2 = g('r2'), rl = g('rl');
        $('[data-w=load]', el).style.display = m === 'd' ? '' : 'none';
        if (!(V > 0 && r1 > 0 && r2 > 0)) { $('.result', el).innerHTML = '<span style="color:var(--bad)">Usa valores maiores que zero.</span>'; return; }
        let svg = '', out = '';
        if (m === 's') {
          const R = r1 + r2, I = V / R, v1 = I * r1, v2 = I * r2;
          svg = `<path class="svg-cu" d="M60 70H110M230 70H300M420 70H560V120H60V70"/>${box(110, 56, 120, 28, 'R1 ' + eng(r1, 'Ω'))}${box(300, 56, 120, 28, 'R2 ' + eng(r2, 'Ω'))}<text class="svg-t" x="30" y="100">${fmt(V)} V</text>`;
          out = `Resistência total = <b>${eng(R, 'Ω')}</b> · Corrente (igual em ambas) = <b>${eng(I, 'A')}</b><br>V em R1 = ${fmt(v1, 3)} V · V em R2 = ${fmt(v2, 3)} V · Potência total = ${eng(V * I, 'W')}`;
        } else if (m === 'p') {
          const R = r1 * r2 / (r1 + r2), i1 = V / r1, i2 = V / r2;
          svg = `<path class="svg-cu" d="M60 30H100M220 30H400M100 110H220M60 110H100M220 110H400M80 30V110M400 30V110"/>${box(100, 16, 120, 28, 'R1 ' + eng(r1, 'Ω'))}${box(100, 96, 120, 28, 'R2 ' + eng(r2, 'Ω'))}<text class="svg-t" x="430" y="75">${fmt(V)} V</text>`;
          out = `Resistência total = <b>${eng(R, 'Ω')}</b> (sempre menor que a menor das duas)<br>I em R1 = ${eng(i1, 'A')} · I em R2 = ${eng(i2, 'A')} · Corrente total = <b>${eng(i1 + i2, 'A')}</b> · Potência total = ${eng(V * (i1 + i2), 'W')}`;
        } else {
          const r2e = rl > 0 ? r2 * rl / (r2 + rl) : r2, vo = V * r2e / (r1 + r2e), vo0 = V * r2 / (r1 + r2), I = V / (r1 + r2e);
          svg = `<text class="svg-t" x="150" y="14">${fmt(V)} V</text><path class="svg-cu" d="M150 20V30M150 58V88M150 116V140"/><circle cx="150" cy="88" r="3" class="svg-cuf"/><path class="svg-cu" d="M150 88H260"/>${box(120, 30, 60, 28, 'R1')}${box(120, 116, 60, 24, 'R2')}<text class="svg-t" x="270" y="92">Vout = ${fmt(vo, 3)} V</text>`;
          out = `Vout = <b>${fmt(vo, 3)} V</b> · Corrente = ${eng(I, 'A')}` + (rl > 0 ? `<br>Sem carga seria ${fmt(vo0, 3)} V: a carga puxa a saída para baixo (R2 ∥ carga = ${eng(r2e, 'Ω')}).` : '<br>Dica: testa uma carga. Um divisor só é estável se a carga for muito maior que R2.');
        }
        $('[data-s]', el).innerHTML = `<svg viewBox="0 0 620 150" width="620" role="img" aria-label="Esquema do circuito" style="max-width:100%;height:auto;min-width:420px">${svg}</svg>`;
        $('.result', el).innerHTML = out;
      };
      el.addEventListener('input', run); run();
    }
  };

  T.stackup = {
    tag: 'PCB', title: 'Camadas da PCB', desc: 'Explora o stackup de 2 e 4 camadas, camada a camada.',
    mount(el) {
      const L = {
        c2: [['mask', 'Máscara de solda', 'Verniz (normalmente verde) que cobre o cobre e deixa só os pads expostos. Evita pontes de solda.', '#2f9a4a', 10], ['cu', 'Cobre superior (L1)', 'Componentes SMD e pistas de sinal. Espessura típica de 35 µm (1 oz).', 'var(--copper)', 8], ['core', 'Núcleo FR4', 'Fibra de vidro com resina epoxy que dá rigidez e isola as camadas. Numa placa de 2 camadas é todo o corpo (cerca de 1,5 mm).', '#c9b27c', 40], ['cu', 'Cobre inferior (L2)', 'Segunda camada de pistas e, tipicamente, um plano de massa generoso.', 'var(--copper)', 8], ['mask', 'Máscara de solda', 'Mesma máscara do lado de baixo.', '#2f9a4a', 10]],
        c4: [['mask', 'Máscara de solda', 'Verniz que protege o cobre e delimita os pads.', '#2f9a4a', 10], ['cu', 'L1 — sinais e componentes', 'Camada de topo: componentes e pistas mais importantes (USB, cristal).', 'var(--copper)', 8], ['pre', 'Prepreg', 'Resina com fibra de vidro semicurada que cola e isola L1 de L2. É fina, o que aproxima o sinal do plano de referência.', '#b9a06a', 16], ['cu', 'L2 — plano de massa (GND)', 'Plano contínuo de massa: dá retorno de corrente curto e blinda os sinais de L1.', 'var(--copper)', 8], ['core', 'Núcleo FR4', 'A parte mais espessa do stackup, que dá rigidez à placa.', '#c9b27c', 34], ['cu', 'L3 — alimentação', 'Planos de 3,3 V e outras tensões, ou pistas adicionais.', 'var(--copper)', 8], ['pre', 'Prepreg', 'Isola L3 de L4.', '#b9a06a', 16], ['cu', 'L4 — sinais e massa', 'Camada de baixo: pistas menos críticas e mais massa.', 'var(--copper)', 8], ['mask', 'Máscara de solda', 'Mesma máscara do lado de baixo.', '#2f9a4a', 10]]
      };
      let n = 'c4', sel = 1;
      el.innerHTML = `<h3>Visualizador de camadas</h3><div class="chips" data-n><button class="chip" data-n="c2">2 camadas</button><button class="chip" data-n="c4">4 camadas</button></div><div data-v class="sim-svg"></div><div class="result" aria-live="polite"></div>`;
      const draw = () => {
        const ls = L[n]; let y = 14;
        let svg = '';
        ls.forEach((l, i) => { const h = l[4]; svg += `<g data-i="${i}" style="cursor:pointer"><path d="M50 ${y + h} l30 -${Math.min(10, h)} h280 l-30 ${Math.min(10, h)} z" fill="${l[3]}" opacity=".55"/><rect x="20" y="${y}" width="340" height="${h}" fill="${l[3]}" stroke="${i === sel ? 'var(--gold)' : 'var(--line2)'}" stroke-width="${i === sel ? 3 : 1}" rx="2"/></g>`; y += h + 12; });
        $('[data-v]', el).innerHTML = `<svg viewBox="0 0 380 ${y + 4}" width="380" role="img" aria-label="Camadas da PCB" style="max-width:100%;height:auto">${svg}</svg><div class="layer-list">${ls.map((l, i) => `<button type="button" class="layer-b ${i === sel ? 'on' : ''}" data-i="${i}"><span class="sw" style="background:${l[3]}"></span>${l[1]}</button>`).join('')}</div>`;
        $('.result', el).innerHTML = `<b>${ls[sel][1]}</b><br>${ls[sel][2]}`;
        el.querySelectorAll('button[data-n]').forEach(b => b.classList.toggle('on', b.dataset.n === n));
      };
      const pick = e => { const g = e.target.closest('[data-i]'); if (g) { sel = +g.dataset.i; draw(); } };
      el.addEventListener('click', e => { const b = e.target.closest('button[data-n]'); if (b) { n = b.dataset.n; sel = 1; draw(); return; } pick(e); });
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { const g = e.target.closest('[data-i]'); if (g) { e.preventDefault(); sel = +g.dataset.i; draw(); } } });
      draw();
    }
  };

  T.mappers = {
    tag: 'Cartuchos', title: 'Comparador de mappers NES', desc: 'NROM, UxROM, CNROM e AxROM: o que o CPU vê em cada janela.',
    mount(el) {
      el.innerHTML = `<h3>Comparador de mappers (NES)</h3>
      <div class="fields">
        <label class="f">Mapper<select data-k="m"><option value="nrom">NROM (sem troca)</option><option value="uxrom" selected>UxROM (troca 16 KB)</option><option value="cnrom">CNROM (troca CHR)</option><option value="axrom">AxROM (troca 32 KB)</option></select></label>
        <label class="f">PRG‑ROM (KB)<select data-k="s"><option>16</option><option>32</option><option>64</option><option selected>128</option><option>256</option></select></label>
        <label class="f">Valor escrito no registo<input type="range" data-k="r" min="0" max="15" value="2"></label>
      </div><div data-g></div><div class="result" aria-live="polite"></div>`;
      const run = () => {
        const m = $('[data-k=m]', el).value; let s = +$('[data-k=s]', el).value;
        const maxs = { nrom: 32, uxrom: 256, cnrom: 32, axrom: 256 }[m]; if (s > maxs) s = maxs;
        const r = +$('[data-k=r]', el).value, b16 = s / 16, b32 = Math.max(1, s / 32);
        let lo, hi, note;
        if (m === 'nrom') { lo = s === 16 ? 'banco 0' : 'banco 0'; hi = s === 16 ? 'banco 0 (espelho)' : 'banco 1'; note = 'Sem registo: o mapa é fixo. Com 16 KB a mesma ROM aparece nas duas janelas.'; }
        else if (m === 'uxrom') { lo = 'banco ' + (r % b16); hi = 'banco ' + (b16 - 1) + ' (fixo)'; note = `O registo escolhe o banco de 16 KB em $8000. O último banco fica fixo em $C000 para guardar o código de arranque. Há ${b16} bancos.`; }
        else if (m === 'cnrom') { lo = 'banco 0'; hi = s === 16 ? 'banco 0 (espelho)' : 'banco 1'; note = `A PRG é fixa. O registo escolhe qual dos bancos de 8 KB de CHR (gráficos) o chip de vídeo vê: CHR banco ${r % 4} (exemplo com 32 KB de CHR).`; }
        else { lo = hi = 'bloco ' + (r % 8 % b32) + ' (32 KB)'; note = `O registo escolhe um bloco de 32 KB que ocupa $8000–$FFFF inteiro. Há ${b32} blocos. O bit 4 escolhe qual das duas nametables o chip de vídeo usa.`; }
        const lab = (t, v, c) => `<div class="bank ${c}" style="min-height:52px;padding:8px"><b>${t}</b><br>${v}</div>`;
        $('[data-g]', el).innerHTML = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0">${lab('$8000–$BFFF', lo, 'sel')}${lab('$C000–$FFFF', hi, m === 'uxrom' ? 'sel' : '')}</div>`;
        $('.result', el).innerHTML = (+$('[data-k=s]', el).value > maxs ? `<span style="color:var(--warn)">Este mapper só suporta até ${maxs} KB; usei ${maxs} KB.</span><br>` : '') + note;
      };
      el.addEventListener('input', run); run();
    }
  };

  /* ---- Emulador CHIP-8 no navegador (mesma lógica do firmware em C) ---- */
  T.chip8 = {
    tag: 'Firmware', title: 'Emulador CHIP-8 com jogos', desc: 'Joga os 3 jogos de exemplo da consola ou escreve o teu programa em hexadecimal; vê registos e ecrã em tempo real.',
    mount(el) {
      const GAMES = {
        digitos: ['Dígitos 0–7 (demonstração)', '6000 610A 6200 F229 D015 7006 7201 3208 1206 1212', ''],
        pong: ['Pong solo', '00E0 6020 610C 62FF 6301 6402 650C 6700 2284 A2A4 D458 A2A2 D012 6901 F915 A2A2 D012 A2A4 D458 6602 E6A1 2278 6608 E6A1 227E A2A4 D458 8024 8134 4100 6301 411E 63FF 403E 62FF 40FF 126C A2A2 D012 89F0 8800 78FB 3F00 1264 3901 1264 6201 2284 7701 2284 F907 3900 1264 121A 695A F915 F907 3900 1270 1200 3500 75FF 00EE 3518 7501 00EE A3F0 F255 A3F8 F733 F265 682E 6901 F129 D895 6834 F229 D895 A3F0 F265 00EE C0C0 C0C0 C0C0 C0C0 C0C0', 'Teclas: 2 sobe, 8 desce. Cada batida na raquete vale 1 ponto.'],
        apanha: ['Apanha', '00E0 641C 6700 2276 2260 A297 661E D462 6901 F915 A294 D013 A297 661E D462 6804 E8A1 226A 6806 E8A1 2270 A297 D462 7101 A294 D013 89F0 411C 1242 F807 3800 123A 1210 3901 1254 A294 D013 2276 7701 2276 2260 123A 695A F915 F907 3900 1258 1200 C03C 683C 8082 6106 00EE 3400 74FE 00EE 3438 7402 00EE A3F0 F255 A3F8 F733 F265 682E 6901 F129 D895 6834 F229 D895 A3F0 F265 00EE E0E0 E0FF FF', 'Teclas: 4 esquerda, 6 direita. Apanha os blocos que caem.'],
        cobra: ['Cobra', '00E0 6A10 6B08 6C01 6D00 6200 6300 80A0 81B0 22AC 22BA 22E4 6906 F915 6902 E9A1 2284 6908 E9A1 228E 6904 E9A1 2298 6906 E9A1 22A2 8AC4 8BD4 4AFF 1278 4A20 1278 4BFF 1278 4B10 1278 6600 5A40 125A 5B50 125A 6601 8040 8150 22AC 80A0 81B0 22AC 3F00 1278 22BA 3600 126E 22D0 1270 22E4 F907 3900 1270 1218 695A F915 F907 3900 127C 1200 3D00 00EE 6C00 6DFF 00EE 3D00 00EE 6C00 6D01 00EE 3C00 00EE 6CFF 6D00 00EE 3C00 00EE 6C01 6D00 00EE 8700 8774 8810 8884 A2F8 D782 00EE 8820 8884 A400 F81E 80A0 81B0 F155 7201 683F 8282 00EE 8830 8884 A400 F81E F165 22AC 7301 683F 8382 00EE C41F C50F 8040 8150 22AC 3F00 12F4 00EE 22AC 12E4 C0C0', 'Teclas: 2, 8, 4, 6. Come a comida e não batas nas paredes nem em ti.'],
        custom: ['Programa personalizado', '', 'Edita o hexadecimal e carrega em Carregar.']
      };
      el.innerHTML = `<h3>Emulador CHIP-8</h3>
      <label class="f">Programa<select data-k="g">${Object.entries(GAMES).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('')}</select></label>
      <p class="muted" data-hint style="margin:6px 0;font-size:.85rem"></p>
      <label class="f">Código (hexadecimal, a partir de 0x200)<textarea data-k="hex" rows="3" spellcheck="false" style="width:100%;font-family:var(--font-mono);font-size:.75rem"></textarea></label>
      <div class="cta-row" style="margin:8px 0"><button class="btn" data-a="load">Carregar</button><button class="btn" data-a="step">1 instrução</button><button class="btn primary" data-a="run">Jogar</button></div>
      <canvas data-cv width="64" height="32" style="width:100%;max-width:512px;image-rendering:pixelated;background:#050c08;border:1px solid var(--line2);border-radius:8px"></canvas>
      <div data-pad style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;max-width:260px;margin:10px 0">${['1','2','3','C','4','5','6','D','7','8','9','E','A','0','B','F'].map(k => `<button class="btn" data-key="${k}" style="min-height:44px;touch-action:none;user-select:none">${k}</button>`).join('')}</div>
      <p class="muted" style="font-size:.8rem;margin:0 0 8px">No teclado: setas = 2, 8, 4, 6 e espaço = 5. No telemóvel usa o teclado no ecrã.</p>
      <div class="result mono" data-st aria-live="off" style="font-size:.8rem;white-space:pre-wrap"></div>`;
      const FONT = [0xF0,0x90,0x90,0x90,0xF0,0x20,0x60,0x20,0x20,0x70,0xF0,0x10,0xF0,0x80,0xF0,0xF0,0x10,0xF0,0x10,0xF0,0x90,0x90,0xF0,0x10,0x10,0xF0,0x80,0xF0,0x10,0xF0,0xF0,0x80,0xF0,0x90,0xF0,0xF0,0x10,0x20,0x40,0x40,0xF0,0x90,0xF0,0x90,0xF0,0xF0,0x90,0xF0,0x10,0xF0,0xF0,0x90,0xF0,0x90,0x90,0xE0,0x90,0xE0,0x90,0xE0,0xF0,0x80,0x80,0x80,0xF0,0xE0,0x90,0x90,0x90,0xE0,0xF0,0x80,0xF0,0x80,0xF0,0xF0,0x80,0xF0,0x80,0x80];
      let c, timer = null, last = '', keys = 0, wait = -1, seed = 0x1234ABCD;
      const H = (v, n) => v.toString(16).toUpperCase().padStart(n, '0');
      const rnd = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; seed >>>= 0; return seed & 255; };
      const reset = () => { c = { mem: new Uint8Array(4096), V: new Uint8Array(16), I: 0, pc: 0x200, st: [], fb: new Uint8Array(2048), dt: 0, snd: 0 }; c.mem.set(FONT); keys = 0; wait = -1; seed = 0x1234ABCD; last = ''; };
      const hex = () => $('[data-k=hex]', el).value.replace(/[^0-9a-fA-F]/g, '');
      const msg = t => { $('[data-st]', el).textContent = t; };
      const stop = () => { if (timer) { clearInterval(timer); timer = null; $('[data-a=run]', el).textContent = 'Jogar'; } };
      const load = () => {
        stop(); reset(); const h = hex();
        if (h.length % 2 || h.length / 2 > 4096 - 0x200) { msg('O programa deve ter pares de dígitos hexadecimais (bytes) e caber em 3584 bytes.'); return false; }
        for (let i = 0; i < h.length; i += 2) c.mem[0x200 + i / 2] = parseInt(h.slice(i, i + 2), 16);
        draw(); return true;
      };
      const step = () => {
        if (wait >= 0) { for (let k = 0; k < 16; k++) if (keys & (1 << k)) { c.V[wait] = k; wait = -1; break; } return; }
        const op = c.mem[c.pc & 0xFFF] << 8 | c.mem[(c.pc + 1) & 0xFFF]; last = H(op, 4); c.pc = (c.pc + 2) & 0xFFF;
        const x = op >> 8 & 15, y = op >> 4 & 15, n = op & 15, kk = op & 255, nnn = op & 0xFFF, V = c.V;
        switch (op >> 12) {
          case 0: if (op === 0xE0) c.fb.fill(0); else if (op === 0xEE && c.st.length) c.pc = c.st.pop(); break;
          case 1: c.pc = nnn; break;
          case 2: if (c.st.length < 16) { c.st.push(c.pc); c.pc = nnn; } break;
          case 3: if (V[x] === kk) c.pc += 2; break;
          case 4: if (V[x] !== kk) c.pc += 2; break;
          case 5: if (n === 0 && V[x] === V[y]) c.pc += 2; break;
          case 6: V[x] = kk; break;
          case 7: V[x] += kk; break;
          case 8: { const a = V[x], b = V[y]; let f = null;
            if (n === 0) V[x] = b; else if (n === 1) V[x] = a | b; else if (n === 2) V[x] = a & b; else if (n === 3) V[x] = a ^ b;
            else if (n === 4) { V[x] = a + b; f = a + b > 255 ? 1 : 0; } else if (n === 5) { V[x] = a - b; f = a >= b ? 1 : 0; }
            else if (n === 6) { V[x] = a >> 1; f = a & 1; } else if (n === 7) { V[x] = b - a; f = b >= a ? 1 : 0; } else if (n === 14) { V[x] = a << 1; f = a >> 7; }
            if (f !== null) V[15] = f; break; }
          case 9: if (n === 0 && V[x] !== V[y]) c.pc += 2; break;
          case 10: c.I = nnn; break;
          case 11: c.pc = (nnn + V[0]) & 0xFFF; break;
          case 12: V[x] = rnd() & kk; break;
          case 13: { const px = V[x] % 64, py = V[y] % 32; V[15] = 0;
            for (let r = 0; r < n; r++) { const bits = c.mem[(c.I + r) & 0xFFF]; for (let b = 0; b < 8; b++) { if (!(bits & (0x80 >> b))) continue; const i = ((py + r) % 32) * 64 + (px + b) % 64; if (c.fb[i]) V[15] = 1; c.fb[i] ^= 1; } } break; }
          case 14: { const p = (keys >> (V[x] & 15)) & 1; if ((kk === 0x9E && p) || (kk === 0xA1 && !p)) c.pc += 2; break; }
          case 15:
            if (kk === 0x07) V[x] = c.dt; else if (kk === 0x0A) wait = x; else if (kk === 0x15) c.dt = V[x]; else if (kk === 0x18) c.snd = V[x];
            else if (kk === 0x1E) c.I = (c.I + V[x]) & 0xFFF; else if (kk === 0x29) c.I = (V[x] & 15) * 5;
            else if (kk === 0x33) { c.mem[c.I & 0xFFF] = V[x] / 100 | 0; c.mem[(c.I + 1) & 0xFFF] = (V[x] / 10 | 0) % 10; c.mem[(c.I + 2) & 0xFFF] = V[x] % 10; }
            else if (kk === 0x55) { for (let i = 0; i <= x; i++) c.mem[(c.I + i) & 0xFFF] = V[i]; } else if (kk === 0x65) { for (let i = 0; i <= x; i++) V[i] = c.mem[(c.I + i) & 0xFFF]; } break;
        }
        c.pc &= 0xFFF;
      };
      const draw = () => {
        const cv = $('[data-cv]', el), g = cv.getContext('2d'), im = g.createImageData(64, 32);
        for (let i = 0; i < 2048; i++) { const on = c.fb[i]; im.data[i * 4] = on ? 255 : 5; im.data[i * 4 + 1] = on ? 210 : 12; im.data[i * 4 + 2] = on ? 80 : 8; im.data[i * 4 + 3] = 255; }
        g.putImageData(im, 0, 0);
        msg(`PC=${H(c.pc, 3)}  I=${H(c.I, 3)}  instrução=${last || '—'}  DT=${c.dt}  ${c.snd > 0 ? 'SOM' : ''}\n` + Array.from(c.V, (v, i) => 'V' + i.toString(16).toUpperCase() + '=' + H(v, 2)).join(' '));
      };
      const sel = () => {
        const g = $('[data-k=g]', el).value; $('[data-hint]', el).textContent = GAMES[g][2];
        if (g !== 'custom') $('[data-k=hex]', el).value = GAMES[g][1];
        load();
      };
      const KB = { ArrowUp: 2, ArrowDown: 8, ArrowLeft: 4, ArrowRight: 6, ' ': 5 };
      const onKey = (down) => (e) => {
        if (!el.isConnected) { document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); return; }
        if (!timer) return;
        const tg = e.target && e.target.tagName; if (tg === 'TEXTAREA' || tg === 'SELECT' || tg === 'INPUT') return;
        let k = KB[e.key]; if (k === undefined && /^[0-9a-f]$/i.test(e.key)) k = parseInt(e.key, 16);
        if (k === undefined) return; e.preventDefault();
        keys = down ? keys | (1 << k) : keys & ~(1 << k);
      };
      const kd = onKey(true), ku = onKey(false);
      document.addEventListener('keydown', kd); document.addEventListener('keyup', ku);
      const pad = $('[data-pad]', el);
      const padSet = (e, down) => { const b = e.target.closest && e.target.closest('[data-key]'); if (!b) return; const k = parseInt(b.dataset.key, 16); keys = down ? keys | (1 << k) : keys & ~(1 << k); b.style.background = down ? 'var(--accent, #2dd4bf)' : ''; if (down) e.preventDefault(); };
      pad.addEventListener('pointerdown', e => padSet(e, true));
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => pad.addEventListener(t, e => padSet(e, false)));
      pad.addEventListener('contextmenu', e => e.preventDefault());
      $('[data-k=g]', el).addEventListener('change', sel);
      el.addEventListener('click', e => {
        const a = e.target.dataset && e.target.dataset.a; if (!a) return;
        if (a === 'load') load();
        else if (a === 'step') { stop(); step(); draw(); }
        else if (a === 'run') {
          if (timer) return stop(); e.target.textContent = 'Parar';
          timer = setInterval(() => { if (!el.isConnected) return stop(); for (let i = 0; i < 15; i++) step(); if (c.dt) c.dt--; if (c.snd) c.snd--; draw(); }, 1000 / 60);
        }
      });
      sel();
    }
  };

  /* ---- Núcleo 6502 (mesmo algoritmo do firmware, testado com o teste funcional de Klaus Dormann) ---- */
  const M6502Core = (function () {
    return function () {
      const c = { a: 0, x: 0, y: 0, sp: 0xFD, p: 0x24, pc: 0, mem: new Uint8Array(65536) };
      const C = 1, Z = 2, I = 4, D = 8, B = 16, U = 32, V = 64, N = 128;
      const setnz = v => { c.p = (c.p & ~(N | Z)) | (v & 0x80) | (v === 0 ? Z : 0); };
      const setf = (f, on) => { if (on) c.p |= f; else c.p &= ~f; };
      const push = v => { c.mem[0x100 + c.sp] = v; c.sp = (c.sp - 1) & 255; };
      const pull = () => { c.sp = (c.sp + 1) & 255; return c.mem[0x100 + c.sp]; };
      const rd = a => c.mem[a & 0xFFFF], wr = (a, v) => { c.mem[a & 0xFFFF] = v & 255; };
      const fetch = () => { const v = c.mem[c.pc]; c.pc = (c.pc + 1) & 0xFFFF; return v; };
      const fetch16 = () => { const l = fetch(); return l | fetch() << 8; };
      function adc(v) {
        const a = c.a, cin = c.p & C;
        if (c.p & D) {
          let al = (a & 15) + (v & 15) + cin; if (al >= 10) al = ((al + 6) & 15) + 16;
          let s = (a & 0xF0) + (v & 0xF0) + al;
          setf(Z, ((a + v + cin) & 255) === 0); setf(N, s & 128); setf(V, ((a ^ s) & (v ^ s) & 128) !== 0);
          if (s >= 0xA0) s += 0x60; setf(C, s >= 256); c.a = s & 255;
        } else {
          const s = a + v + cin; setf(C, s > 255); setf(V, (~(a ^ v) & (a ^ s) & 128) !== 0); c.a = s & 255; setnz(c.a);
        }
      }
      function sbc(v) {
        const a = c.a, cin = c.p & C, bin = a - v - (1 - cin);
        if (c.p & D) {
          let al = (a & 15) - (v & 15) + cin - 1; if (al < 0) al = ((al - 6) & 15) - 16;
          let s = (a & 0xF0) - (v & 0xF0) + al; if (s < 0) s -= 0x60;
          setf(C, bin >= 0); setf(V, ((a ^ v) & (a ^ bin) & 128) !== 0); setnz(bin & 255); c.a = s & 255;
        } else { setf(C, bin >= 0); setf(V, ((a ^ v) & (a ^ bin) & 128) !== 0); c.a = bin & 255; setnz(c.a); }
      }
      const cmp = (r, v) => { setf(C, r >= v); setnz((r - v) & 255); };
      const IMM = 0, ZP = 1, ZPX = 2, ZPY = 3, ABS = 4, ABX = 5, ABY = 6, IZX = 7, IZY = 8;
      function ea(m) {
        switch (m) {
          case IMM: { const a = c.pc; c.pc = (c.pc + 1) & 0xFFFF; return a; }
          case ZP: return fetch();
          case ZPX: return (fetch() + c.x) & 255;
          case ZPY: return (fetch() + c.y) & 255;
          case ABS: return fetch16();
          case ABX: return (fetch16() + c.x) & 0xFFFF;
          case ABY: return (fetch16() + c.y) & 0xFFFF;
          case IZX: { const z = (fetch() + c.x) & 255; return rd(z) | rd((z + 1) & 255) << 8; }
          default: { const z = fetch(); return ((rd(z) | rd((z + 1) & 255) << 8) + c.y) & 0xFFFF; }
        }
      }
      function brk() { c.pc = (c.pc + 1) & 0xFFFF; push(c.pc >> 8); push(c.pc & 255); push(c.p | B | U); c.p |= I; c.pc = rd(0xFFFE) | rd(0xFFFF) << 8; }
      const M1 = [IZX, ZP, IMM, ABS, IZY, ZPX, ABY, ABX], M0 = [IMM, ZP, 0, ABS, 0, ZPX, 0, ABX], FL = [N, V, C, Z];
      c.reset = () => { c.a = c.x = c.y = 0; c.sp = 0xFD; c.p = U | I; c.pc = rd(0xFFFC) | rd(0xFFFD) << 8; };
      c.step = () => {
        const op = fetch(), aaa = op >> 5, bbb = (op >> 2) & 7, cc = op & 3;
        if ((op & 0x1F) === 0x10) { const off = fetch() << 24 >> 24; if (((c.p & FL[aaa >> 1]) !== 0) === ((aaa & 1) === 1)) c.pc = (c.pc + off) & 0xFFFF; return; }
        switch (op) {
          case 0x00: brk(); return;
          case 0x20: { const t = fetch16(), r = (c.pc - 1) & 0xFFFF; push(r >> 8); push(r & 255); c.pc = t; return; }
          case 0x40: c.p = (pull() & ~B) | U; { const l = pull(); c.pc = l | pull() << 8; } return;
          case 0x60: { const l = pull(); c.pc = ((l | pull() << 8) + 1) & 0xFFFF; return; }
          case 0x08: push(c.p | B | U); return;
          case 0x28: c.p = (pull() & ~B) | U; return;
          case 0x48: push(c.a); return;
          case 0x68: c.a = pull(); setnz(c.a); return;
          case 0x88: c.y = (c.y - 1) & 255; setnz(c.y); return;
          case 0xA8: c.y = c.a; setnz(c.y); return;
          case 0xC8: c.y = (c.y + 1) & 255; setnz(c.y); return;
          case 0xE8: c.x = (c.x + 1) & 255; setnz(c.x); return;
          case 0x18: setf(C, 0); return; case 0x38: setf(C, 1); return;
          case 0x58: setf(I, 0); return; case 0x78: setf(I, 1); return;
          case 0xB8: setf(V, 0); return; case 0xD8: setf(D, 0); return; case 0xF8: setf(D, 1); return;
          case 0x8A: c.a = c.x; setnz(c.a); return; case 0x9A: c.sp = c.x; return;
          case 0xAA: c.x = c.a; setnz(c.x); return; case 0xBA: c.x = c.sp; setnz(c.x); return;
          case 0xCA: c.x = (c.x - 1) & 255; setnz(c.x); return; case 0x98: c.a = c.y; setnz(c.a); return;
          case 0xEA: return;
          case 0x4C: c.pc = fetch16(); return;
          case 0x6C: { const p = fetch16(); c.pc = rd(p) | rd((p & 0xFF00) | ((p + 1) & 255)) << 8; return; }
        }
        if (cc === 1) {
          if (aaa === 4 && bbb === 2) return;
          const a = ea(M1[bbb]);
          switch (aaa) {
            case 0: c.a |= rd(a); setnz(c.a); break; case 1: c.a &= rd(a); setnz(c.a); break; case 2: c.a ^= rd(a); setnz(c.a); break;
            case 3: adc(rd(a)); break; case 4: wr(a, c.a); break; case 5: c.a = rd(a); setnz(c.a); break;
            case 6: cmp(c.a, rd(a)); break; default: sbc(rd(a));
          }
          return;
        }
        if (cc === 2) {
          if (bbb === 2 && aaa < 4) {
            let v = c.a; const cin = c.p & C;
            if (aaa === 0) { setf(C, v & 128); v = (v << 1) & 255; } else if (aaa === 1) { setf(C, v & 128); v = ((v << 1) | cin) & 255; }
            else if (aaa === 2) { setf(C, v & 1); v >>= 1; } else { setf(C, v & 1); v = (v >> 1) | cin << 7; }
            c.a = v; setnz(v); return;
          }
          if (bbb === 0 && aaa !== 5) return;
          if (bbb === 2 || bbb === 4 || bbb === 6) return;
          let m;
          switch (bbb) { case 0: m = IMM; break; case 1: m = ZP; break; case 3: m = ABS; break; case 5: m = (aaa === 4 || aaa === 5) ? ZPY : ZPX; break; default: m = aaa === 5 ? ABY : ABX; }
          if (aaa < 4 && m === IMM) return;
          if (aaa === 4 && (m === IMM || m === ABX || m === ABY)) return;
          const a = ea(m), cin = c.p & C; let v;
          switch (aaa) {
            case 0: v = rd(a); setf(C, v & 128); v = (v << 1) & 255; wr(a, v); setnz(v); break;
            case 1: v = rd(a); setf(C, v & 128); v = ((v << 1) | cin) & 255; wr(a, v); setnz(v); break;
            case 2: v = rd(a); setf(C, v & 1); v >>= 1; wr(a, v); setnz(v); break;
            case 3: v = rd(a); setf(C, v & 1); v = (v >> 1) | cin << 7; wr(a, v); setnz(v); break;
            case 4: wr(a, c.x); break; case 5: c.x = rd(a); setnz(c.x); break;
            case 6: v = (rd(a) - 1) & 255; wr(a, v); setnz(v); break; default: v = (rd(a) + 1) & 255; wr(a, v); setnz(v);
          }
          return;
        }
        if (bbb === 2 || bbb === 4 || bbb === 6) return;
        if (aaa === 0 || aaa === 2 || aaa === 3) return;
        if (aaa === 1 && !(bbb === 1 || bbb === 3)) return;
        if (aaa === 4 && (bbb === 0 || bbb === 7)) return;
        if (aaa === 5 && bbb === 0) { const a = ea(IMM); c.y = rd(a); setnz(c.y); return; }
        if ((aaa === 6 || aaa === 7) && (bbb === 5 || bbb === 7)) return;
        const a = ea(M0[bbb]);
        if (aaa === 1) { const v = rd(a); setf(Z, (c.a & v) === 0); setf(N, v & 128); setf(V, v & 64); }
        else if (aaa === 4) wr(a, c.y); else if (aaa === 5) { c.y = rd(a); setnz(c.y); }
        else if (aaa === 6) cmp(c.y, rd(a)); else cmp(c.x, rd(a));
      };
      return c;

    };
  })();
  const P6502 = {"quica": {"hex": "a9058512a9098513a901851485158516a5fdc517f0fa851720580618a5126514851218a51365158513a512d004a9018514c91fd004a9ff8514a513d004a9018515c91fd004a9ff8515e616a516290fd002a90185164c1006a5134a4a4a1869028511a51329070a0a0a0a0a05128510a516a000911060", "src": "; QUICA - um ponto que ressalta nas paredes e deixa um rasto colorido.\n; Ecrã 32x32 a partir de $0200 (1 byte por pixel, cor 0-15). $FD = contador de frames.\n.org $0600\nptr   = $10        ; ponteiro para o pixel (2 bytes)\nx     = $12\ny     = $13\ndx    = $14        ; 1 ou $FF (= -1)\ndy    = $15\ncol   = $16\nlast  = $17\n\nstart:\n  LDA #5\n  STA x\n  LDA #9\n  STA y\n  LDA #1\n  STA dx\n  STA dy\n  STA col\nloop:\n  LDA $FD            ; espera pela próxima frame (60 por segundo)\n  CMP last\n  BEQ loop\n  STA last\n  JSR plot\n  CLC                ; x = x + dx\n  LDA x\n  ADC dx\n  STA x\n  CLC                ; y = y + dy\n  LDA y\n  ADC dy\n  STA y\n  LDA x              ; ressalta na esquerda e na direita\n  BNE notleft\n  LDA #1\n  STA dx\nnotleft:\n  CMP #31\n  BNE notright\n  LDA #$FF\n  STA dx\nnotright:\n  LDA y              ; ressalta em cima e em baixo\n  BNE nottop\n  LDA #1\n  STA dy\nnottop:\n  CMP #31\n  BNE notbottom\n  LDA #$FF\n  STA dy\nnotbottom:\n  INC col            ; cor seguinte (1 a 15)\n  LDA col\n  AND #$0F\n  BNE colok\n  LDA #1\ncolok:\n  STA col\n  JMP loop\n\nplot:                ; desenha a cor \"col\" em (x,y): endereço = $0200 + y*32 + x\n  LDA y\n  LSR\n  LSR\n  LSR\n  CLC\n  ADC #2\n  STA ptr+1\n  LDA y\n  AND #7\n  ASL\n  ASL\n  ASL\n  ASL\n  ASL\n  ORA x\n  STA ptr\n  LDA col\n  LDY #0\n  STA (ptr),Y\n  RTS\n"}, "pintor": {"hex": "a91085128513a9028514208806a5fdc515f0fa8515e617a6ffa9008518e416f002e6188616e005d016a518f0e0e614a514290fd002a90185142088064c0d06e006d00da518f0c620a6062088064c0d06a5172903d0b7e001d006a513f002c613e002d008a513c91ff002e613e003d006a512f002c612e004d008a512c91ff002e6122088064c0d06a5134a4a4a1869028511a51329070a0a0a0a0a05128510a514a000911060a900a8990002990003990004990005c8d0f160", "src": "; PINTOR - desenha com o cursor. Setas (1 a 4) movem, A (5) muda de cor, B (6) limpa o ecrã.\n; $FF = tecla premida, $FD = contador de frames.\n.org $0600\nptr   = $10\nx     = $12\ny     = $13\ncol   = $14\nlast  = $15\nprev  = $16\ntick  = $17\nnew   = $18\n\nstart:\n  LDA #16\n  STA x\n  STA y\n  LDA #2\n  STA col\n  JSR plot\nloop:\n  LDA $FD            ; uma volta por frame\n  CMP last\n  BEQ loop\n  STA last\n  INC tick\n  LDX $FF            ; X = tecla atual\n  LDA #0\n  STA new            ; new = 1 se a tecla acabou de ser premida\n  CPX prev\n  BEQ same\n  INC new\nsame:\n  STX prev\n  CPX #5\n  BNE notA\n  LDA new\n  BEQ loop\n  INC col            ; A: próxima cor (1 a 15)\n  LDA col\n  AND #$0F\n  BNE colok\n  LDA #1\ncolok:\n  STA col\n  JSR plot\n  JMP loop\nnotA:\n  CPX #6\n  BNE notB\n  LDA new\n  BEQ loop\n  JSR clear          ; B: limpa e desenha o cursor\n  JSR plot\n  JMP loop\nnotB:\n  LDA tick           ; os movimentos acontecem de 4 em 4 frames\n  AND #3\n  BNE loop\n  CPX #1\n  BNE notup\n  LDA y\n  BEQ notup\n  DEC y\nnotup:\n  CPX #2\n  BNE notdown\n  LDA y\n  CMP #31\n  BEQ notdown\n  INC y\nnotdown:\n  CPX #3\n  BNE notleft\n  LDA x\n  BEQ notleft\n  DEC x\nnotleft:\n  CPX #4\n  BNE notright\n  LDA x\n  CMP #31\n  BEQ notright\n  INC x\nnotright:\n  JSR plot\n  JMP loop\n\nplot:\n  LDA y\n  LSR\n  LSR\n  LSR\n  CLC\n  ADC #2\n  STA ptr+1\n  LDA y\n  AND #7\n  ASL\n  ASL\n  ASL\n  ASL\n  ASL\n  ORA x\n  STA ptr\n  LDA col\n  LDY #0\n  STA (ptr),Y\n  RTS\n\nclear:               ; põe os 4 blocos de 256 bytes do ecrã a zero\n  LDA #0\n  TAY\ncl:\n  STA $0200,Y\n  STA $0300,Y\n  STA $0400,Y\n  STA $0500,Y\n  INY\n  BNE cl\n  RTS\n"}};
  T.m6502 = {
    tag: 'Firmware', title: 'Máquina PIXEL‑6502', desc: 'Corre programas 6502 num ecrã de 32×32 pixéis e 16 cores, com o mesmo núcleo do firmware.',
    mount(el) {
      const PAL = ['#000000','#ffffff','#880000','#aaffee','#cc44cc','#00cc55','#0000aa','#eeee77','#dd8855','#664400','#ff7777','#333333','#777777','#aaff66','#0088ff','#bbbbbb'];
      el.innerHTML = `<h3>Máquina PIXEL‑6502</h3>
      <p class="muted" style="font-size:.85rem;margin:4px 0 8px">Ecrã em $0200–$05FF (um byte por pixel, cor 0–15), $FD conta frames, $FE é aleatório e $FF é a tecla premida. O programa começa em $0600.</p>
      <label class="f">Programa<select data-k="g"><option value="quica">Quica (ponto com rasto)</option><option value="pintor">Pintor (setas, A muda de cor, B limpa)</option></select></label>
      <div class="cta-row" style="margin:8px 0"><button class="btn" data-a="load">Reiniciar</button><button class="btn" data-a="step">1 instrução</button><button class="btn primary" data-a="run">Executar</button></div>
      <canvas data-cv width="32" height="32" style="width:100%;max-width:384px;image-rendering:pixelated;background:#000;border:1px solid var(--line2);border-radius:8px"></canvas>
      <div data-pad style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;max-width:260px;margin:10px 0">
        <button class="btn" data-key="5" style="min-height:44px;touch-action:none">A (5)</button><button class="btn" data-key="1" style="min-height:44px;touch-action:none">Cima</button><button class="btn" data-key="6" style="min-height:44px;touch-action:none">B (6)</button>
        <button class="btn" data-key="3" style="min-height:44px;touch-action:none">Esq.</button><button class="btn" data-key="2" style="min-height:44px;touch-action:none">Baixo</button><button class="btn" data-key="4" style="min-height:44px;touch-action:none">Dir.</button></div>
      <p class="muted" style="font-size:.8rem;margin:0 0 8px">No teclado: setas, espaço = A, B = B. O pintor só reage às teclas enquanto o programa está a executar.</p>
      <div class="result mono" data-st aria-live="off" style="font-size:.8rem;white-space:pre-wrap"></div>
      <details style="margin-top:8px"><summary>Código-fonte em assembly</summary><pre data-src style="overflow:auto;font-size:.75rem"></pre></details>`;
      let cpu, timer = null, key = 0, seed = 0x2545F491;
      const H = (v, n) => v.toString(16).toUpperCase().padStart(n, '0');
      const load = () => {
        stop(); cpu = M6502Core(); key = 0; const g = $('[data-k=g]', el).value, h = P6502[g].hex;
        for (let i = 0; i < h.length; i += 2) cpu.mem[0x600 + i / 2] = parseInt(h.slice(i, i + 2), 16);
        cpu.mem[0xFFFC] = 0; cpu.mem[0xFFFD] = 6; cpu.reset(); $('[data-src]', el).textContent = P6502[g].src; draw();
      };
      const rnd = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; seed >>>= 0; return seed & 255; };
      const frame = () => {
        cpu.mem[0xFD] = (cpu.mem[0xFD] + 1) & 255; cpu.mem[0xFF] = key;
        for (let i = 0; i < 4000; i++) { if (cpu.mem[cpu.pc] === 0) { stop(); break; } if ((i & 15) === 0) cpu.mem[0xFE] = rnd(); cpu.step(); }
      };
      const draw = () => {
        const g = $('[data-cv]', el).getContext('2d'), im = g.createImageData(32, 32);
        for (let i = 0; i < 1024; i++) { const h = PAL[cpu.mem[0x200 + i] & 15]; im.data[i * 4] = parseInt(h.slice(1, 3), 16); im.data[i * 4 + 1] = parseInt(h.slice(3, 5), 16); im.data[i * 4 + 2] = parseInt(h.slice(5, 7), 16); im.data[i * 4 + 3] = 255; }
        g.putImageData(im, 0, 0);
        const f = (m, ch) => (cpu.p & m) ? ch : '·';
        $('[data-st]', el).textContent = `PC=$${H(cpu.pc, 4)}  A=$${H(cpu.a, 2)}  X=$${H(cpu.x, 2)}  Y=$${H(cpu.y, 2)}  SP=$${H(cpu.sp, 2)}  ${f(128, 'N')}${f(64, 'V')}${f(8, 'D')}${f(4, 'I')}${f(2, 'Z')}${f(1, 'C')}  tecla=${key}`;
      };
      const stop = () => { if (timer) { clearInterval(timer); timer = null; $('[data-a=run]', el).textContent = 'Executar'; } };
      const KB = { ArrowUp: 1, ArrowDown: 2, ArrowLeft: 3, ArrowRight: 4, ' ': 5, b: 6, B: 6 };
      const kh = down => e => {
        if (!el.isConnected) { document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); return; }
        if (!timer) return; const tg = e.target && e.target.tagName; if (tg === 'TEXTAREA' || tg === 'SELECT' || tg === 'INPUT') return;
        const k = KB[e.key]; if (!k) return; e.preventDefault(); key = down ? k : (key === k ? 0 : key);
      };
      const kd = kh(true), ku = kh(false); document.addEventListener('keydown', kd); document.addEventListener('keyup', ku);
      const pad = $('[data-pad]', el);
      const ps = (e, down) => { const b = e.target.closest && e.target.closest('[data-key]'); if (!b) return; const k = +b.dataset.key; key = down ? k : (key === k ? 0 : key); b.style.background = down ? 'var(--accent, #2dd4bf)' : ''; if (down) e.preventDefault(); };
      pad.addEventListener('pointerdown', e => ps(e, true)); ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => pad.addEventListener(t, e => ps(e, false)));
      $('[data-k=g]', el).addEventListener('change', load);
      el.addEventListener('click', e => {
        const a = e.target.dataset && e.target.dataset.a; if (!a) return;
        if (a === 'load') load();
        else if (a === 'step') { stop(); cpu.step(); draw(); }
        else if (a === 'run') { if (timer) return stop(); e.target.textContent = 'Parar'; timer = setInterval(() => { if (!el.isConnected) return stop(); frame(); draw(); }, 1000 / 60); }
      });
      load();
    }
  };

  /* ---- Variantes: RAM do framebuffer e largura de banda do ecrã ---- */
  T.variantes = {
    tag: 'Projeto', title: 'Calculadora de variantes', desc: 'O ecrã cabe na RAM do microcontrolador? Quantos FPS dá o barramento?',
    mount(el) {
      const MCU = { rp2040: ['RP2040', 264], esp32s3: ['ESP32-S3 (só SRAM interna)', 512], esp32s3p: ['ESP32-S3 com PSRAM de 8 MB', 8192], stm32f4: ['STM32F405', 192], stm32h7: ['STM32H743', 1024] };
      const LCD = { st7789: ['2,4" ST7789V2/V3 320×240, SPI (o ST7789V original só ~15 MHz)', 320, 240, 16, 1, 62.5], ili9488: ['3,5" ILI9488 480×320, SPI (24 bits/pixel no fio)', 480, 320, 24, 1, 40], par16: ['3,5" 480×320, paralelo 16 bits (8080)', 480, 320, 16, 16, 20], rgb: ['4,3" 480×272, RGB paralelo', 480, 272, 16, 16, 9] };
      el.innerHTML = `<h3>Calculadora de variantes</h3><div class="fields">
        <label class="f">Microcontrolador<select data-k="m">${Object.entries(MCU).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('')}</select></label>
        <label class="f">Ecrã<select data-k="l">${Object.entries(LCD).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('')}</select></label>
        <label class="f">Relógio do barramento (MHz)<input type="number" data-k="c" min="1" max="200" step="0.5" value="62.5"></label></div>
        <div class="result" aria-live="polite"></div>`;
      const run = () => {
        const m = MCU[$('[data-k=m]', el).value], l = LCD[$('[data-k=l]', el).value], clk = +$('[data-k=c]', el).value || 1;
        const px = l[1] * l[2], fbKB = px * 2 / 1024, ram = m[1];
        const bitsPerFrame = px * l[3], secs = bitsPerFrame / (clk * 1e6 * l[4]), fps = 1 / secs;
        const pct = fbKB / ram * 100;
        let ram_txt = fbKB > ram ? `<span style="color:var(--warn)">Não cabe: o framebuffer completo (${fbKB.toFixed(0)} KB) é maior do que a RAM (${ram} KB). Usa buffer parcial por faixas ou um MCU com mais RAM.</span>` : pct > 60 ? `<span style="color:var(--warn)">Cabe, mas ocupa ${pct.toFixed(0)}% da RAM: sobra pouco para o jogo e a pilha.</span>` : `Cabe, ocupa ${pct.toFixed(0)}% da RAM.`;
        $('.result', el).innerHTML = `Pixéis: <b>${px.toLocaleString('pt-PT')}</b><br>Framebuffer RGB565 (2 bytes/pixel): <b>${fbKB.toFixed(0)} KB</b> de ${ram} KB.<br>${ram_txt}<br>Tempo para enviar 1 frame: <b>${(secs * 1000).toFixed(1)} ms</b> → máximo teórico <b>${fps.toFixed(0)} FPS</b>${fps < 30 ? ' <span style="color:var(--warn)">(abaixo de 30 FPS; considera atualizar só as zonas que mudam)</span>' : ''}.<br><small>Máximo teórico: ignora comandos, pausas e contenção de DMA. Confirma o relógio máximo na ficha técnica do ecrã e do MCU.</small>`;
      };
      $('[data-k=l]', el).addEventListener('change', () => { $('[data-k=c]', el).value = LCD[$('[data-k=l]', el).value][5]; run(); });
      el.addEventListener('input', run); run();
    }
  };

  window.TOOLS = T;
  window.mountTools = function (root) {
    root.querySelectorAll('[data-tool]').forEach(el => {
      const t = T[el.dataset.tool]; if (!t || el.dataset.mounted) return;
      el.classList.add('tool'); el.dataset.mounted = '1';
      try { t.mount(el); } catch (e) { el.innerHTML = '<p>Não foi possível carregar esta ferramenta.</p>'; console.error(e); }
    });
  };

  /* Ícones dos componentes */
  const defs = '<defs><linearGradient id="gk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4d52"/><stop offset="1" stop-color="#1b1c1f"/></linearGradient><linearGradient id="gm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1f1ee"/><stop offset="1" stop-color="#a9aaa6"/></linearGradient><linearGradient id="gc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9894a"/><stop offset="1" stop-color="#8a4a1c"/></linearGradient><linearGradient id="gb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f7fe0"/><stop offset="1" stop-color="#1c3a82"/></linearGradient><linearGradient id="gg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f9a62"/><stop offset="1" stop-color="#145233"/></linearGradient></defs>';
  const lead = 'stroke="#c9ccd1" stroke-width="2.2" stroke-linecap="round"';
  const body = (x, y, w, h, r) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r || 2}" fill="url(#gk)" stroke="#0c0c0e" stroke-width=".8"/><rect x="${x + 1}" y="${y + 1}" width="${w - 2}" height="2" rx="1" fill="#fff" opacity=".12"/>`;
  const pin1 = (x, y) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#0c0c0e" stroke="#8d9096" stroke-width=".6"/>`;
  const mark = (x, y, t) => `<text x="${x}" y="${y}" font-family="JetBrains Mono,monospace" font-size="5" fill="#b9bcc2" text-anchor="middle">${t}</text>`;
  const pins = (n, x0, step, y1, y2, dir) => Array.from({ length: n }, (_, k) => `<path d="M${x0 + k * step} ${y1}V${y2}" ${lead}/>`).join('');
  const ic = {
    res: '<path d="M4 24h12M48 24h12" stroke="#c9ccd1" stroke-width="2.4" stroke-linecap="round"/><rect x="14" y="15" width="36" height="18" rx="9" fill="url(#gc)" stroke="#5c2f10" stroke-width=".8"/><rect x="21" y="15" width="4" height="18" fill="#7a3b12"/><rect x="28" y="15" width="4" height="18" fill="#111"/><rect x="35" y="15" width="4" height="18" fill="#c8322b"/><rect x="43" y="15" width="3" height="18" fill="#d4af37"/>',
    cap: '<rect x="14" y="14" width="36" height="20" rx="2" fill="#b9975b" stroke="#7a6232" stroke-width=".8"/><rect x="14" y="14" width="8" height="20" rx="2" fill="url(#gm)"/><rect x="42" y="14" width="8" height="20" rx="2" fill="url(#gm)"/><rect x="22" y="15" width="20" height="2" fill="#fff" opacity=".25"/>',
    ecap: '<rect x="14" y="6" width="36" height="36" rx="8" fill="url(#gb)" stroke="#142a63" stroke-width=".8"/><path d="M38 6h4a8 8 0 0 1 8 8v20a8 8 0 0 1-8 8h-4z" fill="#e8e6dc" opacity=".85"/><text x="44" y="28" font-family="JetBrains Mono,monospace" font-size="9" fill="#1c3a82" text-anchor="middle">−</text><ellipse cx="26" cy="24" rx="7" ry="9" fill="#fff" opacity=".12"/>',
    ind: '<rect x="12" y="10" width="40" height="28" rx="4" fill="url(#gk)" stroke="#0c0c0e" stroke-width=".8"/><circle cx="32" cy="24" r="10" fill="none" stroke="url(#gc)" stroke-width="3"/><circle cx="32" cy="24" r="4.5" fill="none" stroke="#d9894a" stroke-width="2"/><rect x="12" y="20" width="4" height="8" fill="url(#gm)"/><rect x="48" y="20" width="4" height="8" fill="url(#gm)"/>',
    xtal: '<rect x="10" y="14" width="44" height="20" rx="3" fill="url(#gm)" stroke="#6f7075" stroke-width=".8"/><rect x="14" y="18" width="36" height="12" rx="2" fill="#8d8f92"/>' + '<text x="32" y="27" font-family="JetBrains Mono,monospace" font-size="6" fill="#222" text-anchor="middle">12.000</text><rect x="10" y="14" width="5" height="20" rx="2" fill="#d6c27a"/><rect x="49" y="14" width="5" height="20" rx="2" fill="#d6c27a"/>',
    led: '<path d="M22 44v-8M42 44v-8" ' + lead + '/><path d="M18 32V20a14 14 0 0 1 28 0v12z" fill="#ff6a5a" stroke="#a52418" stroke-width=".8"/><path d="M24 12a9 9 0 0 1 8-4" stroke="#fff" stroke-width="2.2" stroke-linecap="round" fill="none" opacity=".6"/><rect x="16" y="32" width="32" height="4" rx="1" fill="#e04a3a"/>',
    diode: '<path d="M3 24h10M51 24h10" stroke="#c9ccd1" stroke-width="2.4" stroke-linecap="round"/><rect x="12" y="15" width="40" height="18" rx="3" fill="url(#gk)" stroke="#0c0c0e" stroke-width=".8"/><rect x="42" y="15" width="6" height="18" fill="#e8e6dc"/>',
    fet: body(16, 12, 32, 18, 2) + '<path d="M22 30v10M32 30v10M42 30v10" ' + lead + '/>' + mark(32, 24, 'AO3400'),
    ic5: body(16, 14, 32, 20, 2) + pin1(21, 19) + '<path d="M22 34v8M32 34v8M42 34v8M22 14V6M42 14V6" ' + lead + '/>' + mark(34, 28, 'AP2112'),
    ic6: body(16, 14, 32, 20, 2) + pin1(21, 19) + '<path d="M22 34v8M32 34v8M42 34v8M22 14V6M32 14V6M42 14V6" ' + lead + '/>' + mark(34, 28, 'USBLC6'),
    soic: body(14, 12, 36, 24, 2) + pin1(19, 17) + pins(4, 20, 8, 12, 5) + pins(4, 20, 8, 36, 43) + mark(34, 28, 'W25Q128'),
    qfn: '<rect x="10" y="6" width="44" height="36" rx="3" fill="url(#gk)" stroke="#0c0c0e" stroke-width=".8"/>' + [0, 1, 2, 3, 4, 5, 6, 7].map(k => `<rect x="${14 + k * 4.6}" y="40" width="2.6" height="3" fill="#d6c27a"/><rect x="${14 + k * 4.6}" y="5" width="2.6" height="3" fill="#d6c27a"/>`).join('') + pin1(16, 12) + mark(32, 26, 'RP2040') + '<rect x="14" y="30" width="36" height=".8" fill="#fff" opacity=".12"/>',
    dip: body(6, 13, 52, 22, 2) + '<path d="M6 21a3 3 0 0 1 0 6" fill="#7b7e84"/>' + pins(7, 11, 7, 13, 6) + pins(7, 11, 7, 35, 42) + mark(33, 27, '74HC165'),
    mod: '<rect x="8" y="6" width="48" height="36" rx="2" fill="url(#gg)" stroke="#0b3a22" stroke-width=".8"/><rect x="22" y="10" width="20" height="24" rx="1" fill="url(#gm)"/><rect x="26" y="14" width="12" height="2" fill="#555"/>' + [0, 1, 2, 3, 4, 5].map(k => `<circle cx="${14 + k * 7.2}" cy="39" r="1.3" fill="#d6c27a"/>`).join(''),
    bat: '<rect x="8" y="10" width="44" height="28" rx="4" fill="#8aa0c4" stroke="#475c80" stroke-width=".8"/><rect x="52" y="19" width="5" height="10" rx="1.5" fill="#c9ccd1"/><rect x="11" y="13" width="20" height="22" rx="2" fill="#2b3a58" opacity=".35"/><text x="32" y="29" font-family="JetBrains Mono,monospace" font-size="8" fill="#1d2a45" text-anchor="middle">LiPo</text>',
    lcd: '<rect x="6" y="5" width="52" height="38" rx="3" fill="url(#gk)" stroke="#0c0c0e" stroke-width=".8"/><rect x="10" y="9" width="44" height="30" rx="1" fill="url(#gb)"/><rect x="14" y="14" width="8" height="8" fill="#ffd166"/><rect x="26" y="20" width="8" height="8" fill="#52d6a2"/><rect x="38" y="13" width="8" height="8" fill="#ef6b6b"/><path d="M10 9L54 39" stroke="#fff" stroke-width="6" opacity=".07"/>',
    spk: '<circle cx="32" cy="24" r="19" fill="url(#gk)" stroke="#0c0c0e" stroke-width=".8"/><circle cx="32" cy="24" r="13" fill="#2a2b2f" stroke="#55585e" stroke-width="1"/><circle cx="32" cy="24" r="6" fill="#666a70"/><circle cx="32" cy="24" r="2.2" fill="#1b1c1f"/><circle cx="32" cy="24" r="9.5" fill="none" stroke="#55585e" stroke-width=".6"/>',
    sw: '<rect x="12" y="8" width="40" height="32" rx="3" fill="url(#gm)" stroke="#6f7075" stroke-width=".8"/><circle cx="32" cy="24" r="10" fill="url(#gk)" stroke="#0c0c0e" stroke-width=".8"/><circle cx="32" cy="22" r="6" fill="#4a4d52" opacity=".6"/>' + [[15, 11], [49, 11], [15, 37], [49, 37]].map(a => `<circle cx="${a[0]}" cy="${a[1]}" r="1.3" fill="#8d9096"/>`).join(''),
    usb: '<rect x="8" y="12" width="48" height="24" rx="12" fill="url(#gm)" stroke="#6f7075" stroke-width=".8"/><rect x="15" y="19" width="34" height="10" rx="5" fill="#26272a"/><rect x="19" y="23" width="26" height="2" rx="1" fill="#d6c27a"/>',
    edge: '<rect x="6" y="4" width="52" height="28" rx="2" fill="url(#gg)" stroke="#0b3a22" stroke-width=".8"/>' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => `<rect x="${9 + k * 4.9}" y="30" width="3.2" height="14" fill="#e0b84a" stroke="#9a7a1f" stroke-width=".4"/>`).join('') + '<rect x="14" y="10" width="18" height="12" rx="1" fill="url(#gk)"/>'
  };
  window.compIcon = (k) => `<svg viewBox="0 0 64 48" width="64" height="48" aria-hidden="true">${defs}${ic[k] || ic.soic}</svg>`;
})();
