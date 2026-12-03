/* Nível 1 — Iniciante */
window.COURSE = {
  levels: [
    { id: 1, name: 'Iniciante', tag: 'NÍVEL 01', desc: 'Eletricidade, componentes, ferramentas e soldadura. Do zero absoluto.' },
    { id: 2, name: 'Intermédio', tag: 'NÍVEL 02', desc: 'Lógica digital, microcontroladores, protocolos, comandos, vídeo e áudio.' },
    { id: 3, name: 'Avançado', tag: 'NÍVEL 03', desc: 'Desenho de PCB no KiCad, alimentação, layout, fabrico e montagem SMD.' },
    { id: 4, name: 'Pro', tag: 'NÍVEL 04', desc: 'Cartuchos, mappers, firmware, arquiteturas retro, debug e produto final.' }
  ],
  modules: []
};

const M = (m) => window.COURSE.modules.push(m);

M({
  id: 'anatomia', level: 1, title: 'Anatomia de uma consola', time: '15 min',
  summary: 'Os 7 blocos que existem em todas as consolas, da NES à Switch.',
  objectives: ['Identificar os blocos funcionais de uma consola', 'Perceber como os dados circulam entre eles', 'Conhecer o roteiro deste curso'],
  body: `
<p>Uma consola de videojogos é, no fundo, um computador especializado. Seja uma NES de 1985 ou uma consola portátil feita por ti com um microcontrolador de 4 €, tem sempre os mesmos blocos fundamentais.</p>
<figure>
<svg viewBox="0 0 720 330" width="720" role="img" aria-label="Diagrama de blocos de uma consola">
  <g class="svg-cu"><path d="M360 165 H210 M360 165 H510 M360 165 V60 M360 165 V270 M210 165 V70 M510 165 V70 M210 165 V260 M510 165 V260"/></g>
  <rect class="svg-box" x="290" y="130" width="140" height="70" rx="8" style="stroke:var(--copper)"/>
  <text class="svg-t" x="360" y="160" text-anchor="middle" style="font-weight:600">CPU / MCU</text>
  <text class="svg-m" x="360" y="178" text-anchor="middle">o cérebro</text>
  <rect class="svg-box" x="140" y="40" width="140" height="56" rx="8"/><text class="svg-t" x="210" y="65" text-anchor="middle">Memória</text><text class="svg-m" x="210" y="82" text-anchor="middle">RAM + ROM/Flash</text>
  <rect class="svg-box" x="440" y="40" width="140" height="56" rx="8"/><text class="svg-t" x="510" y="65" text-anchor="middle">Vídeo</text><text class="svg-m" x="510" y="82" text-anchor="middle">GPU/PPU → ecrã</text>
  <rect class="svg-box" x="290" y="20" width="140" height="44" rx="8"/><text class="svg-t" x="360" y="47" text-anchor="middle">Relógio (clock)</text>
  <rect class="svg-box" x="140" y="234" width="140" height="56" rx="8"/><text class="svg-t" x="210" y="259" text-anchor="middle">Input</text><text class="svg-m" x="210" y="276" text-anchor="middle">comandos</text>
  <rect class="svg-box" x="440" y="234" width="140" height="56" rx="8"/><text class="svg-t" x="510" y="259" text-anchor="middle">Áudio</text><text class="svg-m" x="510" y="276" text-anchor="middle">APU → altifalante</text>
  <rect class="svg-box" x="290" y="250" width="140" height="56" rx="8"/><text class="svg-t" x="360" y="275" text-anchor="middle">Cartucho</text><text class="svg-m" x="360" y="292" text-anchor="middle">jogo (ROM) + saves</text>
  <rect class="svg-box" x="20" y="135" width="110" height="60" rx="8" style="stroke:var(--gold)"/><text class="svg-t" x="75" y="161" text-anchor="middle">Alimentação</text><text class="svg-m" x="75" y="178" text-anchor="middle">5V → 3.3V</text>
  <path d="M130 165 H140" class="svg-cu" style="stroke:var(--gold)"/><path d="M140 165 H210" class="svg-cu" style="stroke:var(--gold);stroke-dasharray:4 4"/>
</svg>
<figcaption>FIG 1.1 — Os blocos de qualquer consola. As linhas cor de cobre são os barramentos (pistas) que ligam tudo.</figcaption>
</figure>
<h2>Os 7 blocos</h2>
<div class="tbl-wrap"><table>
<tr><th>Bloco</th><th>O que faz</th><th>Na NES (1985)</th><th>Na tua consola DIY</th></tr>
<tr><td>CPU</td><td>Executa as instruções do jogo</td><td>Ricoh 2A03 (6502 a 1,79 MHz)</td><td>RP2040 (2× Cortex‑M0+ a 133 MHz)</td></tr>
<tr><td>Memória</td><td>Guarda dados temporários (RAM) e código (ROM)</td><td>2 KB RAM</td><td>264 KB SRAM interna</td></tr>
<tr><td>Vídeo</td><td>Gera a imagem 60 vezes por segundo</td><td>PPU 2C02, 256×240</td><td>Ecrã ST7789 320×240 por SPI</td></tr>
<tr><td>Áudio</td><td>Gera som e música</td><td>APU (2 quadrados, triângulo, ruído, DPCM)</td><td>PWM ou I2S + amplificador</td></tr>
<tr><td>Input</td><td>Lê os botões do jogador</td><td>Comando com shift register 4021</td><td>Botões em GPIO ou comando estilo NES</td></tr>
<tr><td>Cartucho</td><td>Contém o jogo e, às vezes, saves</td><td>PRG‑ROM + CHR‑ROM + mapper</td><td>Flash SPI W25Q + conector de borda</td></tr>
<tr><td>Alimentação</td><td>Converte e distribui energia estável</td><td>Regulador 7805 (9V→5V)</td><td>USB‑C 5V + LiPo + regulador 3,3V</td></tr>
</table></div>
<div class="callout"><b class="t">Ideia-chave</b><p>O CPU não "vê" o ecrã nem os botões diretamente: comunica com tudo através de <b>barramentos</b> — conjuntos de fios (pistas na PCB) por onde passam endereços, dados e sinais de controlo. Perceber barramentos é perceber consolas.</p></div>
<h2>O ciclo de um jogo</h2>
<p>Todos os jogos correm o mesmo ciclo, normalmente 60 vezes por segundo (60 Hz). Cada volta tem um orçamento de <code>1000 ms ÷ 60 ≈ 16,7 ms</code>:</p>
<ol>
<li><b>Ler input</b> — que botões estão carregados?</li>
<li><b>Atualizar</b> — mover personagens, física, colisões, lógica.</li>
<li><b>Desenhar</b> — compor a imagem na memória de vídeo.</li>
<li><b>Esperar pelo VBlank</b> — o momento em que o ecrã termina de desenhar, para evitar "tearing".</li>
</ol>
<h2>O roteiro deste curso</h2>
<p>Vais subir quatro níveis. No fim do nível Pro terás a informação necessária para desenhar, fabricar e programar a <b>PIXEL‑1</b>, uma consola portátil com cartuchos removíveis (ver <a href="#/projeto">Projeto final</a>).</p>
<ul>
<li><b>Iniciante:</b> eletricidade, componentes, ferramentas e soldar.</li>
<li><b>Intermédio:</b> lógica digital, microcontroladores, protocolos, comandos, vídeo e áudio.</li>
<li><b>Avançado:</b> desenho de PCB, alimentação, layout, fabrico e montagem.</li>
<li><b>Pro:</b> cartuchos, bank switching, firmware, arquiteturas retro, debug e produto.</li>
</ul>`,
  quiz: [
    { q: 'Qual é o orçamento de tempo de cada frame num jogo a 60 FPS?', o: ['1,6 ms', '16,7 ms', '60 ms', '100 ms'], a: 1, e: '1000 ms / 60 frames ≈ 16,7 ms por frame.' },
    { q: 'Como comunica o CPU com a memória e os periféricos?', o: ['Por Wi‑Fi', 'Através de barramentos (endereços, dados, controlo)', 'Diretamente pelo ecrã', 'Pela alimentação'], a: 1, e: 'Os barramentos são as "autoestradas" de pistas que ligam o CPU a tudo o resto.' },
    { q: 'O que é o VBlank?', o: ['Um erro de vídeo', 'O intervalo em que o ecrã não está a ser desenhado', 'Um tipo de cartucho', 'Um modo de poupança de bateria'], a: 1, e: 'É a janela segura para atualizar a memória de vídeo sem "tearing".' }
  ]
});

M({
  id: 'eletricidade', level: 1, title: 'Eletricidade sem medo', time: '25 min',
  summary: 'Tensão, corrente, resistência, Lei de Ohm e potência — com calculadora.',
  objectives: ['Distinguir tensão, corrente e resistência', 'Aplicar a Lei de Ohm', 'Calcular potência e escolher componentes que não aquecem demais'],
  body: `
<p>Antes de desenhar qualquer placa, tens de dominar três grandezas. A analogia clássica é a da água num cano:</p>
<div class="tbl-wrap"><table>
<tr><th>Grandeza</th><th>Símbolo / Unidade</th><th>Analogia</th><th>Na consola</th></tr>
<tr><td>Tensão</td><td>V — volt (V)</td><td>Pressão da água</td><td>USB fornece 5 V; o MCU funciona a 3,3 V</td></tr>
<tr><td>Corrente</td><td>I — ampere (A)</td><td>Caudal (litros por segundo)</td><td>Um ecrã pode gastar ~80 mA</td></tr>
<tr><td>Resistência</td><td>R — ohm (Ω)</td><td>Estreitamento do cano</td><td>Resistência de 330 Ω limita a corrente de um LED</td></tr>
<tr><td>Potência</td><td>P — watt (W)</td><td>Trabalho feito / calor</td><td>Determina aquecimento e autonomia</td></tr>
</table></div>
<h2>Lei de Ohm</h2>
<p>A relação mais importante da eletrónica:</p>
<p style="font-family:var(--font-mono);font-size:1.3rem;color:var(--copper2)">V = I × R &nbsp;&nbsp;|&nbsp;&nbsp; I = V ÷ R &nbsp;&nbsp;|&nbsp;&nbsp; R = V ÷ I</p>
<p>E a potência: <code>P = V × I = I² × R</code>. Uma resistência de 1/4 W (0,25 W) é a mais comum; se o cálculo der mais que isso, escolhe uma maior — e deixa margem de 2×.</p>
<div data-tool="ohm"></div>
<h2>Exemplo: ligar um LED</h2>
<div data-diagram="led"></div>
<p>Um LED vermelho tem queda de tensão (Vf) de ~2,0 V e queremos 10 mA. Com alimentação de 3,3 V:</p>
<pre><code>R = (Vcc − Vf) ÷ I
R = (3,3 − 2,0) ÷ 0,010 = 130 Ω  → usa o valor comercial seguinte: 150 Ω
P = (1,3 V) × 0,010 A = 13 mW    → uma 1/10 W (0402/0603) chega</code></pre>
<div data-tool="led"></div>
<div data-tool="circuito"></div>
<h2>Série e paralelo</h2>
<ul>
<li><b>Série:</b> as resistências somam-se: <code>Rt = R1 + R2</code>. A corrente é igual em todas.</li>
<li><b>Paralelo:</b> <code>1/Rt = 1/R1 + 1/R2</code>. A tensão é igual em todas. Dois condensadores em paralelo <i>somam</i> capacidade.</li>
<li><b>Divisor de tensão:</b> <code>Vout = Vin × R2 ÷ (R1 + R2)</code>. Usado para medir a tensão da bateria com o ADC (ex.: 4,2 V → 2,1 V com duas resistências de 100 kΩ).</li>
</ul>
<h2>DC vs AC e a massa (GND)</h2>
<p>A tua consola funciona em corrente contínua (DC). <b>GND</b> (massa, 0 V) é a referência de todas as tensões. Regra de ouro: <b>todos os circuitos que comunicam entre si têm de partilhar a mesma massa</b>. Um comando que "não funciona" muitas vezes tem simplesmente o GND desligado.</p>
<div class="callout bad"><b class="t">Segurança</b><p>Nunca trabalhes com tensão da rede (230 V AC). Usa sempre fontes USB ou baterias e carregadores certificados. Baterias LiPo em curto-circuito podem incendiar-se.</p></div>`,
  quiz: [
    { q: 'Tens 5 V e uma resistência de 1 kΩ. Que corrente passa?', o: ['5 A', '0,5 mA', '5 mA', '50 mA'], a: 2, e: 'I = V/R = 5/1000 = 0,005 A = 5 mA.' },
    { q: 'Qual é a potência dissipada por uma resistência de 100 Ω com 50 mA?', o: ['0,25 W', '5 W', '0,025 W', '2,5 W'], a: 0, e: 'P = I²R = 0,05² × 100 = 0,25 W — no limite de uma 1/4 W; escolhe 1/2 W para ter margem.' },
    { q: 'Porque é que dois circuitos que comunicam têm de partilhar GND?', o: ['Para gastarem menos', 'Porque a tensão é sempre medida em relação a uma referência comum', 'Por estética', 'Não é necessário'], a: 1, e: 'Sem referência comum, o "3,3 V" de um não significa nada para o outro.' }
  ]
});

M({
  id: 'passivos', level: 1, title: 'Componentes passivos', time: '30 min',
  summary: 'Resistências, condensadores, indutores, ferrites e o código de cores.',
  objectives: ['Ler o código de cores e códigos SMD', 'Saber para que serve cada tipo de condensador', 'Perceber o desacoplamento — a regra nº1 das PCBs'],
  body: `
<p>Os passivos não amplificam nem controlam: limitam, guardam ou filtram energia. Numa consola típica, mais de 70% dos componentes são passivos.</p>
<h2>Resistências</h2>
<p>Servem para limitar corrente, criar divisores de tensão e definir níveis lógicos (pull‑up/pull‑down). Têm três parâmetros: <b>valor</b> (Ω), <b>tolerância</b> (±1% ou ±5%) e <b>potência</b> (W).</p>
<div data-tool="colorcode"></div>
<h3>Encapsulamentos</h3>
<div class="tbl-wrap"><table>
<tr><th>Tipo</th><th>Tamanho</th><th>Potência típica</th><th>Quando usar</th></tr>
<tr><td>THT axial</td><td>6 mm corpo</td><td>1/4 W</td><td>Breadboard e primeiros kits</td></tr>
<tr><td>SMD 1206</td><td>3,2 × 1,6 mm</td><td>1/4 W</td><td>Fácil de soldar à mão</td></tr>
<tr><td>SMD 0805</td><td>2,0 × 1,25 mm</td><td>1/8 W</td><td>Bom compromisso para soldar à mão</td></tr>
<tr><td>SMD 0603</td><td>1,6 × 0,8 mm</td><td>1/10 W</td><td>Padrão em montagem industrial</td></tr>
<tr><td>SMD 0402</td><td>1,0 × 0,5 mm</td><td>1/16 W</td><td>Placas compactas, montagem por máquina</td></tr>
</table></div>
<p>Código SMD de 3 dígitos: <code>472</code> = 47 × 10² = 4,7 kΩ. Código E96 de 4 dígitos: <code>1002</code> = 100 × 10² = 10 kΩ.</p>
<h2>Condensadores</h2>
<p>Guardam carga e libertam-na rapidamente — como um pequeno reservatório. Unidade: farad (F); na prática usas pF, nF e µF.</p>
<div class="tbl-wrap"><table>
<tr><th>Tipo</th><th>Gama</th><th>Uso na consola</th><th>Cuidado</th></tr>
<tr><td>Cerâmico MLCC (X7R/X5R)</td><td>10 pF – 47 µF</td><td>Desacoplamento junto de cada pino de alimentação</td><td>Perdem capacidade com tensão DC aplicada (DC bias)</td></tr>
<tr><td>Cerâmico C0G/NP0</td><td>1 pF – 10 nF</td><td>Cristais, filtros de precisão</td><td>Valores baixos</td></tr>
<tr><td>Eletrolítico alumínio</td><td>1 µF – 10 mF</td><td>Reservatório na entrada de alimentação</td><td><b>Tem polaridade!</b> Ao contrário pode rebentar</td></tr>
<tr><td>Tântalo / polímero</td><td>1 – 470 µF</td><td>Saída de reguladores compactos</td><td>Polaridade; tântalo falha em curto</td></tr>
</table></div>
<h3>Desacoplamento: a regra nº 1</h3>
<p>Quando um chip digital comuta, puxa picos de corrente em nanossegundos. As pistas têm indutância e não conseguem fornecer essa corrente a tempo — a tensão local cai e o chip pode reiniciar ou corromper dados. A solução:</p>
<div class="callout ok"><b class="t">Regra</b><p>Um condensador cerâmico de <b>100 nF</b> o mais perto possível de <b>cada</b> pino de alimentação (VDD) de cada chip, com ligação curta à massa. Mais um condensador de <b>10 µF</b> por zona/regulador.</p></div>
<figure>
<svg viewBox="0 0 520 180" width="520" role="img" aria-label="Posicionamento de condensador de desacoplamento">
  <rect x="190" y="40" width="140" height="100" rx="6" class="svg-box"/>
  <text class="svg-t" x="260" y="95" text-anchor="middle">MCU</text>
  <g fill="var(--copper)">${[0,1,2,3,4].map(i=>`<rect x="${200+i*26}" y="28" width="10" height="12"/>`).join('')}</g>
  <text class="svg-m" x="213" y="22">VDD</text>
  <rect x="200" y="0" width="10" height="0"/>
  <rect x="150" y="4" width="34" height="16" rx="2" fill="var(--gold)"/>
  <text class="svg-m" x="130" y="16" text-anchor="end">100 nF ✓ perto</text>
  <path d="M184 12 H205 V28" class="svg-cu"/>
  <rect x="420" y="80" width="34" height="16" rx="2" fill="var(--faint)"/>
  <text class="svg-m" x="437" y="118" text-anchor="middle">✗ longe</text>
  <path d="M420 88 H380 V20 H310 V28" class="svg-cu" style="stroke-dasharray:4 4;stroke:var(--bad)"/>
</svg>
<figcaption>FIG 3.1 — Condensador de desacoplamento: quanto mais curta a pista até ao pino e à massa, melhor.</figcaption>
</figure>
<h2>Indutores e ferrites</h2>
<ul>
<li><b>Indutor:</b> guarda energia num campo magnético. Essencial em reguladores comutados (buck/boost). Parâmetros: indutância (µH), corrente de saturação (Isat) e resistência DC (DCR).</li>
<li><b>Ferrite bead:</b> parece uma resistência, mas bloqueia ruído de alta frequência. Ótima para separar a alimentação analógica (áudio) da digital.</li>
</ul>
<h2>Cristais e osciladores</h2>
<p>Dão o ritmo ao CPU. O RP2040 usa um cristal de <b>12 MHz</b> com dois condensadores de carga (tipicamente 15–27 pF, conforme a ficha técnica). Fica sempre o mais perto possível dos pinos XIN/XOUT.</p>`,
  quiz: [
    { q: 'Uma resistência SMD marcada "103" vale:', o: ['103 Ω', '1 kΩ', '10 kΩ', '100 kΩ'], a: 2, e: '10 × 10³ = 10 000 Ω = 10 kΩ.' },
    { q: 'Onde deve ficar o condensador de desacoplamento de 100 nF?', o: ['Em qualquer lugar da placa', 'Junto do conector USB', 'O mais perto possível do pino de alimentação do chip', 'Debaixo da bateria'], a: 2, e: 'A pista curta minimiza a indutância e permite fornecer os picos de corrente.' },
    { q: 'Que componente tem polaridade e pode rebentar se for montado ao contrário?', o: ['Cerâmico C0G', 'Resistência', 'Eletrolítico', 'Ferrite'], a: 2, e: 'Eletrolíticos e tântalos têm polaridade marcada.' }
  ]
});

M({
  id: 'ativos', level: 1, title: 'Componentes ativos', time: '30 min',
  summary: 'Díodos, LEDs, transístores BJT e MOSFET, reguladores e circuitos integrados.',
  objectives: ['Usar díodos para proteção', 'Comutar cargas com transístores', 'Escolher entre LDO e regulador comutado'],
  body: `
<h2>Díodos</h2>
<p>Deixam passar corrente num só sentido (ânodo → cátodo, a risca marca o cátodo).</p>
<ul>
<li><b>Schottky</b> (ex.: SS14): queda baixa (~0,3 V com pouca corrente, até 0,5 V a 1 A). Proteção contra inversão de polaridade e "OR" entre USB e bateria.</li>
<li><b>Zener</b>: mantém uma tensão fixa em inversa. Limitação simples.</li>
<li><b>TVS / ESD</b> (ex.: USBLC6‑2): absorvem descargas eletrostáticas. Obrigatórios nas linhas USB e em contactos expostos como o conector do cartucho.</li>
<li><b>LED</b>: díodo que emite luz. Precisa sempre de resistência limitadora.</li>
</ul>
<h2>Transístores: interruptores eletrónicos</h2>
<div data-diagram="mosfet"></div>
<p>Um pino de microcontrolador fornece poucos miliamperes (o RP2040 recomenda ~4–12 mA por pino). Para ligar um motor de vibração (~80 mA) ou a retroiluminação do ecrã, usas um transístor como interruptor.</p>
<div class="tbl-wrap"><table>
<tr><th>Tipo</th><th>Controlo</th><th>Exemplo</th><th>Uso típico</th></tr>
<tr><td>BJT NPN</td><td>Corrente na base (precisa de resistência ~1 kΩ)</td><td>MMBT3904, BC547</td><td>Cargas pequenas, LEDs</td></tr>
<tr><td>MOSFET canal N</td><td>Tensão na gate</td><td>AO3400, 2N7002</td><td>Comutar o lado de massa (low‑side): motor, retroiluminação</td></tr>
<tr><td>MOSFET canal P</td><td>Tensão na gate (ativo a baixo)</td><td>AO3401, DMG2305</td><td>Comutar o lado positivo (high‑side), power path, interruptor de alimentação</td></tr>
</table></div>
<div class="callout warn"><b class="t">Atenção ao MOSFET</b><p>Escolhe MOSFETs "logic level" com <b>Vgs(th)</b> baixo (≤ 1,5 V) e Rds(on) especificado a 2,5 V. Senão um GPIO a 3,3 V não o liga completamente e ele aquece. Com motores ou bobinas, coloca sempre um díodo de roda livre em paralelo com a carga.</p></div>
<h2>Reguladores de tensão</h2>
<p>A bateria LiPo varia entre 4,2 V (cheia) e ~3,0 V (vazia). O MCU quer 3,3 V estáveis.</p>
<div class="tbl-wrap"><table>
<tr><th></th><th>LDO (linear)</th><th>Comutado (buck/boost)</th></tr>
<tr><td>Exemplos</td><td>AP2112K‑3.3, MCP1700, XC6206</td><td>TPS63020 (buck‑boost), TPS62203 (buck)</td></tr>
<tr><td>Eficiência</td><td>Vout/Vin (ex.: 3,3/4,2 = 79%)</td><td>85–95%</td></tr>
<tr><td>Ruído</td><td>Muito baixo</td><td>Ripple de comutação; requer layout cuidado</td></tr>
<tr><td>Componentes</td><td>2 condensadores</td><td>Indutor + vários condensadores</td></tr>
<tr><td>Dropout</td><td>Precisa Vin > Vout + dropout (~0,25 V)</td><td>Buck‑boost funciona com Vin abaixo de Vout</td></tr>
</table></div>
<p>Para uma primeira consola, um <b>LDO de 600 mA</b> (AP2112K) é simples e suficiente. A partir de ~3,55 V de bateria já não consegue manter 3,3 V — perdes os últimos ~10–15% da bateria. Um buck‑boost resolve isso.</p>
<h2>Circuitos integrados (CI)</h2>
<p>Os chips vêm em vários encapsulamentos. Quanto mais pequeno, mais difícil de soldar à mão:</p>
<p><code>DIP</code> (furos, breadboard) → <code>SOIC</code> (1,27 mm, fácil) → <code>TSSOP</code> (0,65 mm) → <code>QFN</code> (sem pernas, pad térmico por baixo; o RP2040 é QFN‑56) → <code>BGA</code> (esferas por baixo; só com forno e raio‑X).</p>
<p>O pino 1 está sempre marcado com um ponto ou chanfro. <b>Lê sempre a ficha técnica (datasheet)</b>: é a fonte de verdade para tensões, pinout e circuito de referência.</p>`,
  quiz: [
    { q: 'Que componente usarias para proteger as linhas USB de descargas eletrostáticas?', o: ['Condensador eletrolítico', 'Díodo TVS/ESD como o USBLC6‑2', 'Resistência de 1 Ω', 'Cristal'], a: 1, e: 'Os TVS desviam o pico de ESD para a massa antes de chegar ao chip.' },
    { q: 'Para ligar um motor de vibração a partir de um GPIO, usas:', o: ['O GPIO diretamente', 'Um MOSFET canal N logic level + díodo de roda livre', 'Um LDO', 'Uma ferrite'], a: 1, e: 'O GPIO não dá corrente suficiente; o díodo protege contra o pico indutivo.' },
    { q: 'Qual a eficiência aproximada de um LDO de 3,3 V alimentado a 4,2 V?', o: ['~50%', '~79%', '~95%', '100%'], a: 1, e: 'η ≈ Vout/Vin = 3,3/4,2 ≈ 79%. O resto é calor.' }
  ]
});

M({
  id: 'ferramentas', level: 1, title: 'Bancada e ferramentas', time: '20 min',
  summary: 'O que comprar, por que ordem, e como trabalhar em segurança.',
  objectives: ['Montar uma bancada básica com orçamento controlado', 'Usar o multímetro', 'Proteger os componentes de ESD'],
  body: `
<h2>Kit essencial (fase 1)</h2>
<div class="tbl-wrap"><table>
<tr><th>Ferramenta</th><th>Para quê</th><th>Dica</th></tr>
<tr><td>Ferro de soldar com controlo de temperatura</td><td>Soldar THT e SMD</td><td>Estações tipo TS101/Pinecil ou estação com ponta T12; pontas cónica e chanfrada (bisel)</td></tr>
<tr><td>Solda 0,5–0,8 mm com fluxo</td><td>Unir componentes</td><td>Sn63/Pb37 é mais fácil; sem chumbo (SAC305) exige mais temperatura</td></tr>
<tr><td>Fluxo em gel (no‑clean)</td><td>Fazer a solda fluir</td><td>O segredo para SMD. Usa muito</td></tr>
<tr><td>Malha dessoldadora + bomba</td><td>Corrigir erros</td><td>Malha com fluxo para pontes de solda</td></tr>
<tr><td>Multímetro</td><td>Medir V, A, Ω, continuidade</td><td>Com modo de continuidade com bip</td></tr>
<tr><td>Pinça fina ESD</td><td>Pegar em SMD</td><td>Ponta curva e ponta reta</td></tr>
<tr><td>Breadboard + jumpers</td><td>Prototipar sem soldar</td><td>Não usar para sinais rápidos (&gt;10 MHz)</td></tr>
<tr><td>Lupa ou microscópio USB</td><td>Inspecionar juntas</td><td>Indispensável a partir de 0603</td></tr>
</table></div>
<h2>Fase 2 (intermédio/avançado)</h2>
<ul>
<li><b>Analisador lógico</b> (clone de 8 canais a 24 MHz + PulseView/sigrok): ver SPI, I2C e o protocolo do comando.</li>
<li><b>Fonte de bancada</b> com limite de corrente: liga placas novas a 100 mA para não queimar nada no primeiro arranque.</li>
<li><b>Estação de ar quente</b> e <b>placa de pré-aquecimento</b>: QFN e retrabalho.</li>
<li><b>Osciloscópio</b> (2 canais, ≥ 50 MHz): ver ruído de alimentação, sinais analógicos e áudio.</li>
<li><b>Debug probe</b> SWD (Raspberry Pi Debug Probe ou outro RP2040 com firmware picoprobe).</li>
</ul>
<h2>Usar o multímetro</h2>
<ol>
<li><b>Tensão (V⎓):</b> ponta preta no GND, vermelha no ponto. Em paralelo com o circuito.</li>
<li><b>Continuidade:</b> com a placa <b>desligada</b>. Bip = ligação. Usa para encontrar curtos entre 3V3 e GND antes de ligar.</li>
<li><b>Corrente (A):</b> muda a ponta vermelha para a entrada mA/A e liga em <b>série</b>. Esquecer-te de voltar atrás é a forma clássica de queimar o fusível.</li>
<li><b>Resistência (Ω):</b> sempre sem alimentação.</li>
</ol>
<div class="callout warn"><b class="t">ESD — o inimigo invisível</b><p>Uma descarga que nem sentes (&lt; 3000 V) pode danificar um chip CMOS. Usa pulseira antiestática ligada à terra, tapete ESD e guarda chips em sacos antiestáticos.</p></div>
<div class="callout bad"><b class="t">Segurança</b><p>O ferro está a ~350 °C: usa sempre suporte. Fumos de fluxo irritam os pulmões — usa extrator com filtro de carvão ou ventilação. Lava as mãos depois de usar solda com chumbo e não comas na bancada. Usa óculos ao cortar pernas de componentes.</p></div>`,
  quiz: [
    { q: 'Como medes a corrente de uma placa?', o: ['Em paralelo, na escala de V', 'Em série, com a ponta na entrada mA/A', 'Em continuidade', 'Com o osciloscópio desligado'], a: 1, e: 'O amperímetro tem de estar no caminho da corrente.' },
    { q: 'Qual é a melhor prática no primeiro arranque de uma placa nova?', o: ['Ligar logo à bateria', 'Fonte com limite de corrente baixo e verificar curtos antes', 'Ligar a 12 V para testar', 'Ligar sem o regulador'], a: 1, e: 'Se houver um curto, o limite de corrente evita danos.' },
    { q: 'Para que serve o analisador lógico?', o: ['Medir resistências', 'Capturar e descodificar sinais digitais (SPI, I2C, comando)', 'Soldar', 'Carregar baterias'], a: 1, e: 'É a ferramenta para depurar protocolos digitais.' }
  ]
});

M({
  id: 'soldar', level: 1, title: 'Soldar como deve ser', time: '30 min',
  summary: 'THT, SMD, juntas boas e más, pontes de solda e retrabalho.',
  objectives: ['Fazer juntas THT fiáveis', 'Soldar 0805 e SOIC à mão', 'Diagnosticar juntas defeituosas'],
  body: `
<h2>Temperaturas de referência</h2>
<div class="tbl-wrap"><table>
<tr><th>Solda</th><th>Ponto de fusão</th><th>Ponta do ferro</th></tr>
<tr><td>Sn63/Pb37 (com chumbo)</td><td>183 °C</td><td>320–350 °C</td></tr>
<tr><td>SAC305 (sem chumbo)</td><td>~217 °C</td><td>350–380 °C</td></tr>
<tr><td>Pasta de baixa temperatura (Sn42/Bi58)</td><td>138 °C</td><td>Para retrabalho e placas sensíveis</td></tr>
</table></div>
<h2>Soldar THT (componentes de furos)</h2>
<ol class="steps">
<li>Limpa a ponta (esponja de latão) e estanha-a com um pouco de solda.</li>
<li>Encosta a ponta ao <b>pad e à perna ao mesmo tempo</b> durante 1–2 s.</li>
<li>Aplica a solda no lado oposto à ponta (na junta, não no ferro).</li>
<li>Retira primeiro a solda, depois o ferro. Total: 3–4 s.</li>
<li>A junta boa é brilhante (com chumbo), côncava, em forma de "vulcão". Corta a perna em excesso.</li>
</ol>
<h2>Soldar SMD (0805, SOT‑23, SOIC)</h2>
<ol class="steps">
<li>Estanha <b>um</b> pad.</li>
<li>Com a pinça, posiciona o componente e reaquece esse pad para o fixar.</li>
<li>Solda o(s) outro(s) pad(s). Volta ao primeiro e refaz se necessário.</li>
<li>Para chips (SOIC/TSSOP): fixa dois cantos opostos, aplica fluxo abundante, e faz "drag soldering" com ponta bisel ou ponta "mini‑wave".</li>
<li>Pontes de solda? Mais fluxo e malha dessoldadora. Limpa resíduos com álcool isopropílico (IPA ≥ 99%).</li>
</ol>
<h2>Diagnóstico de juntas</h2>
<div class="tbl-wrap"><table>
<tr><th>Defeito</th><th>Aspeto</th><th>Causa</th><th>Correção</th></tr>
<tr><td>Junta fria</td><td>Baça, granulada, em bola</td><td>Calor insuficiente, mexeu ao arrefecer</td><td>Fluxo + reaquecer</td></tr>
<tr><td>Ponte</td><td>Solda a unir dois pinos</td><td>Solda a mais</td><td>Fluxo + malha</td></tr>
<tr><td>Falta de solda</td><td>Pad visível, perna solta</td><td>Pouca solda</td><td>Adicionar solda</td></tr>
<tr><td>Tombstoning</td><td>Componente "em pé"</td><td>Aquecimento desigual (reflow)</td><td>Reaquecer e baixar</td></tr>
<tr><td>Pad arrancado</td><td>Cobre levantado</td><td>Calor/força a mais</td><td>Fio de cobre + verniz UV</td></tr>
</table></div>
<div class="callout ok"><b class="t">Exercício prático</b><p>Compra um kit de prática SMD (com 0805/0603/SOIC) e um kit THT (ex.: um "Simon" ou um contador com LEDs). Faz pelo menos 100 juntas antes de soldar a tua primeira placa da consola.</p></div>`,
  quiz: [
    { q: 'Onde aplicas a solda numa junta THT?', o: ['Na ponta do ferro', 'Na junta (pad + perna), do lado oposto ao ferro', 'Antes de aquecer', 'No componente'], a: 1, e: 'Assim a solda flui porque a junta está quente, e não fica apenas "colada".' },
    { q: 'Uma junta baça e granulada é sinal de:', o: ['Junta perfeita', 'Junta fria', 'Excesso de fluxo', 'Solda sem chumbo correta'], a: 1, e: 'Juntas frias são mecanicamente e eletricamente fracas.' },
    { q: 'Como removes uma ponte de solda entre pinos de um SOIC?', o: ['Com uma faca', 'Fluxo + malha dessoldadora', 'Mais solda sem fluxo', 'Água'], a: 1, e: 'A malha absorve o excesso por capilaridade.' }
  ]
});
