/* Nível 3 — Avançado (PCB) e Nível 4 — Pro */
M({
  id: 'kicad', level: 3, title: 'Do esquema à PCB no KiCad', time: '45 min',
  summary: 'O fluxo completo: símbolos, esquema, ERC, footprints, layout, DRC e Gerbers.',
  objectives: ['Dominar o fluxo de trabalho do KiCad', 'Organizar um esquema legível', 'Associar footprints corretos'],
  body: `
<p>O <b>KiCad</b> é gratuito, open source e usado por profissionais. Tudo o que aprendes aqui aplica-se também a Altium ou EasyEDA.</p>
<figure>
<svg viewBox="0 0 700 110" width="700" role="img" aria-label="Fluxo KiCad">
${['Esquema','ERC','Footprints','Layout','DRC','Gerbers','Fabrico'].map((s,i)=>`<rect class="svg-box" x="${8+i*99}" y="30" width="84" height="44" rx="8" ${i===3?'style="stroke:var(--copper)"':''}/><text class="svg-t" x="${50+i*99}" y="57" text-anchor="middle">${s}</text>${i<6?`<path d="M${92+i*99} 52 H${107+i*99}" class="svg-cu"/>`:''}`).join('')}
</svg>
<figcaption>FIG 13.1 — Fluxo de trabalho: cada passo tem uma verificação antes do seguinte.</figcaption>
</figure>
<h2>1. Esquema (Schematic Editor)</h2>
<ul>
<li>Usa <b>folhas hierárquicas</b>: Alimentação, MCU, Ecrã, Áudio, Input, Cartucho. Uma página por bloco.</li>
<li>Usa <b>etiquetas de rede (net labels)</b> em vez de fios longos: <code>SPI0_SCK</code>, <code>CART_CS</code>, <code>PAD_LATCH</code>.</li>
<li>Símbolos de alimentação <code>+3V3</code>, <code>VBAT</code>, <code>VBUS</code>, <code>GND</code> por todo o lado — nunca fios.</li>
<li>Escreve notas no esquema: "colocar C12 junto ao pino 1", "impedância 90 Ω diferencial".</li>
<li>Cada componente com <b>campos</b> preenchidos: Value, Footprint, MPN (referência do fabricante) e LCSC (se montares na JLCPCB).</li>
</ul>
<h2>2. ERC — verificação elétrica</h2>
<p>O ERC deteta pinos desligados, saídas em curto e redes de alimentação sem fonte. Marca pinos intencionalmente desligados com o símbolo "no connect" (X). Usa o flag <code>PWR_FLAG</code> nas redes alimentadas por conectores.</p>
<h2>3. Footprints</h2>
<p>O footprint é o desenho físico dos pads na placa. O erro nº 1 de iniciantes é <b>footprint errado</b> — o chip chega e não encaixa.</p>
<ul>
<li>Confirma sempre com o "recommended land pattern" da ficha técnica.</li>
<li>Imprime a placa em papel a 100% e pousa os componentes por cima antes de encomendar.</li>
<li>Atenção a módulos de ecrã: o pinout varia entre fornecedores, mesmo com o mesmo controlador.</li>
<li>Para conectores de cartucho, desenha um footprint próprio (vês como no módulo de cartuchos).</li>
</ul>
<h2>4–5. Layout e DRC</h2>
<p>No editor de PCB: define as <b>regras de desenho</b> (Board Setup) com as capacidades do fabricante <b>antes</b> de começar. Valores seguros para fabricantes de baixo custo:</p>
<div class="tbl-wrap"><table>
<tr><th>Regra</th><th>Valor seguro</th><th>Mínimo típico (2 camadas)</th></tr>
<tr><td>Largura de pista</td><td>0,2 mm (sinal), 0,4–0,6 mm (alimentação)</td><td>0,127 mm (5 mil)</td></tr>
<tr><td>Isolamento (clearance)</td><td>0,2 mm</td><td>0,127 mm</td></tr>
<tr><td>Via: furo / anel</td><td>0,3 mm / 0,6 mm</td><td>0,2 mm / 0,45 mm</td></tr>
<tr><td>Distância à borda</td><td>0,5 mm</td><td>0,3 mm</td></tr>
<tr><td>Serigrafia: altura / traço</td><td>1,0 mm / 0,15 mm</td><td>0,8 mm / 0,15 mm</td></tr>
</table></div>
<p class="mono" style="font-size:.8rem;color:var(--muted)">Confirma sempre na página de capacidades do teu fabricante — os mínimos mudam com o tipo de placa e o preço.</p>
<h2>6. Gerbers e ficheiros de fabrico</h2>
<p><b>Ficheiro → Plot</b>: gera Gerbers (uma por camada: F.Cu, B.Cu, F.Mask, B.Mask, F.Silkscreen, B.Silkscreen, Edge.Cuts, F.Paste) + ficheiro de furação (Excellon). Para montagem, também a <b>BOM</b> e o <b>CPL</b> (posições dos componentes). Verifica sempre num visualizador de Gerbers antes de enviar.</p>
<div class="callout ok"><b class="t">Fluxo pro</b><p>Usa Git para o projeto KiCad (os ficheiros são texto). Cria uma tag por cada revisão encomendada (<code>rev-A</code>, <code>rev-B</code>) e serigrafa a revisão e a data na placa.</p></div>`,
  quiz: [
    { q: 'O que é um footprint?', o: ['O símbolo no esquema', 'O desenho físico dos pads e contorno do componente na PCB', 'A ficha técnica', 'O preço'], a: 1, e: 'O símbolo é lógico; o footprint é físico.' },
    { q: 'Quando defines as regras de DRC do fabricante?', o: ['No fim, antes de enviar', 'Antes de começar o layout', 'Nunca', 'Depois de receber a placa'], a: 1, e: 'Assim o editor impede-te de violar as regras enquanto desenhas.' },
    { q: 'Que camada Gerber define o contorno da placa?', o: ['F.Cu', 'F.Mask', 'Edge.Cuts', 'F.Paste'], a: 2, e: 'Edge.Cuts define a forma e recortes da placa.' }
  ]
});

M({
  id: 'kicadpratica', level: 3, title: 'KiCad na prática: PIXEL‑1 passo a passo', time: '60 min',
  summary: 'Do projeto vazio aos Gerbers: atalhos, bibliotecas, regras, stackup de 4 camadas e verificações.',
  objectives: ['Abrir o projeto KiCad de partida e organizar as folhas', 'Associar símbolos e footprints e correr o ERC', 'Fazer o layout, o DRC e exportar os ficheiros de fabrico'],
  body: `
<p>Este módulo é prático: segue os passos no teu computador com o <b>projeto de partida</b> da página <a href="#/ficheiros">Ficheiros</a> (esquema com 6 folhas, placa de 4 camadas e regras de pistas).</p>
<div class="callout"><b class="t">Antes de começares</b><p>Instala o KiCad 8 ou mais recente. Os atalhos abaixo são os predefinidos no KiCad 8; podes vê‑los em <b>Preferências → Atalhos de teclado</b>.</p></div>
<h2>1. Abrir e organizar o projeto</h2>
<ol class="steps">
<li><b>Abre o <code>pixel1.kicad_pro</code>.</b><p style="margin:4px 0 6px">No esquema raiz vês as folhas Alimentacao, MCU, Ecra, Audio, Input e Cartucho. Entra numa folha com duplo clique.</p></li>
<li><b>Lê a nota de cada folha.</b><p style="margin:4px 0 6px">Cada uma diz o que desenhar. Apaga a nota quando terminares a folha.</p></li>
<li><b>Guarda cedo e muitas vezes.</b><p style="margin:4px 0 6px">Com Git, faz um commit por folha concluída.</p></li>
</ol>
<h2>2. Desenhar o esquema</h2>
<div class="tbl-wrap"><table>
<tr><th>Ação</th><th>Atalho (esquema)</th></tr>
<tr><td>Adicionar símbolo</td><td class="mono">A</td></tr>
<tr><td>Adicionar símbolo de alimentação (GND, +3V3)</td><td class="mono">P</td></tr>
<tr><td>Desenhar fio</td><td class="mono">W</td></tr>
<tr><td>Etiqueta de rede</td><td class="mono">L</td></tr>
<tr><td>Marcar pino sem ligação (no connect)</td><td class="mono">Q</td></tr>
<tr><td>Mover / arrastar / rodar</td><td class="mono">M / G / R</td></tr>
<tr><td>Editar propriedades</td><td class="mono">E</td></tr>
</table></div>
<ol class="steps">
<li><b>MCU.</b><p style="margin:4px 0 6px">Coloca o RP2040 (biblioteca <code>MCU_RaspberryPi</code>) e a flash W25Q128. Liga a flash aos pinos QSPI do RP2040 e põe um condensador de 100 nF em cada pino de alimentação. Segue o design de referência da Raspberry Pi.</p></li>
<li><b>Etiquetas em vez de fios longos.</b><p style="margin:4px 0 6px">Usa etiquetas globais com os nomes do pinout (<code>LCD_DC</code>, <code>BTN_A</code>, <code>CART_DET</code>) para ligar folhas diferentes.</p></li>
<li><b>Anota.</b><p style="margin:4px 0 6px">Ferramentas → Anotar símbolos: atribui R1, C1, U1…</p></li>
<li><b>ERC.</b><p style="margin:4px 0 6px">Inspecionar → Verificador de regras elétricas. Corrige até ficar a zero erros e todos os avisos serem compreendidos. Pinos de alimentação sem driver pedem um símbolo <code>PWR_FLAG</code>.</p></li>
</ol>
<h2>3. Footprints</h2>
<p>Ferramentas → Atribuir footprints. Exemplos de escolhas habituais (confirma sempre o desenho mecânico na ficha técnica antes de aceitar):</p>
<div class="tbl-wrap"><table>
<tr><th>Componente</th><th>Footprint típico</th></tr>
<tr><td>RP2040</td><td class="mono">Package_DFN_QFN: QFN‑56‑1EP 7×7 mm, passo 0,4 mm</td></tr>
<tr><td>W25Q128JVSIQ</td><td class="mono">Package_SO: SOIC‑8 (versão 208 mil)</td></tr>
<tr><td>Resistências e condensadores</td><td class="mono">Resistor_SMD / Capacitor_SMD: 0603</td></tr>
<tr><td>Furos de fixação</td><td class="mono">MountingHole: M3</td></tr>
</table></div>
<div class="callout warn"><b class="t">Imprime 1:1</b><p>Antes de encomendar, imprime a PCB à escala real em papel e pousa os componentes por cima. Apanha erros de footprint que o DRC não vê.</p></div>
<h2>4. Preparar a placa</h2>
<ol class="steps">
<li><b>Stackup.</b><p style="margin:4px 0 6px">Configuração da placa → Stackup físico: 4 camadas de cobre, normalmente sinal / GND / alimentação / sinal. Usa os valores de dielétrico do teu fabricante para calcular a impedância do USB.</p></li>
<li><b>Classes de rede.</b><p style="margin:4px 0 6px">O projeto já traz Default (0,2 mm), Potencia (0,4 mm) e USB (0,3 mm, par diferencial). Ajusta ao fabricante.</p></li>
<li><b>Atualizar PCB a partir do esquema.</b><p style="margin:4px 0 6px">Atalho <span class="mono">F8</span> no esquema ou no editor de PCB. Os footprints aparecem juntos e ligados por linhas de ligação (ratsnest).</p></li>
</ol>
<h2>5. Layout</h2>
<div class="tbl-wrap"><table>
<tr><th>Ação</th><th>Atalho (PCB)</th></tr>
<tr><td>Traçar pista</td><td class="mono">X</td></tr>
<tr><td>Inserir via durante o traçado</td><td class="mono">V</td></tr>
<tr><td>Preencher zonas de cobre</td><td class="mono">B</td></tr>
<tr><td>Mover / rodar / virar para o outro lado</td><td class="mono">M / R / F</td></tr>
<tr><td>Vista 3D</td><td class="mono">Alt+3</td></tr>
</table></div>
<ol class="steps">
<li><b>Primeiro, o que é mecânico.</b><p style="margin:4px 0 6px">Conectores, ecrã, botões, furos e o contorno (Edge.Cuts). Depois o RP2040, a flash e o cristal.</p></li>
<li><b>Desacoplamento junto aos pinos.</b><p style="margin:4px 0 6px">Cada 100 nF encostado ao pino que alimenta, com via curta para GND.</p></li>
<li><b>Plano de GND contínuo.</b><p style="margin:4px 0 6px">Mantém o plano de massa de L2 sem cortes por baixo das pistas rápidas (QSPI, USB, SPI do ecrã).</p></li>
<li><b>USB como par diferencial.</b><p style="margin:4px 0 6px">Traça D+ e D− juntos, com comprimentos próximos, sem vias desnecessárias.</p></li>
</ol>
<h2>6. Verificar e exportar</h2>
<ol class="steps">
<li><b>DRC.</b><p style="margin:4px 0 6px">Inspecionar → Verificador de regras de projeto. Zero erros; lê cada aviso.</p></li>
<li><b>Gerbers.</b><p style="margin:4px 0 6px">Ficheiro → Saídas de fabrico → Gerbers. Exporta também o ficheiro de furação.</p></li>
<li><b>Posições dos componentes.</b><p style="margin:4px 0 6px">Para montagem assistida, exporta o ficheiro de posições e a BOM (<code>bom_pixel1.csv</code> serve de ponto de partida).</p></li>
<li><b>Revê no visualizador de Gerbers</b> antes de enviar ao fabricante e guarda uma tag Git <code>rev-A</code>.</li>
</ol>
<div class="callout ok"><b class="t">Repara</b><p>O projeto de partida não é uma placa terminada: é o esqueleto para treinares o fluxo completo. A PIXEL‑1 real fica pronta quando todas as folhas passam no ERC e a placa passa no DRC.</p></div>`,
  quiz: [
    { q: 'Para que serve o ERC?', o: ['Verificar regras de espaçamento na PCB', 'Detetar erros elétricos no esquema, como pinos por ligar', 'Exportar Gerbers', 'Calcular o preço'], a: 1, e: 'ERC é o verificador do esquema; o DRC é o da placa.' },
    { q: 'O que faz Atualizar PCB a partir do esquema (F8)?', o: ['Apaga o esquema', 'Traz footprints e ligações do esquema para a PCB', 'Gera o firmware', 'Fecha o projeto'], a: 1, e: 'Mantém esquema e PCB sincronizados.' },
    { q: 'Porque se coloca o condensador de desacoplamento junto ao pino?', o: ['Por estética', 'Para reduzir a indutância do caminho e fornecer corrente local aos picos', 'Para gastar menos cobre', 'É indiferente'], a: 1, e: 'Quanto mais curto o caminho, menor o ruído na alimentação do chip.' }
  ]
});

M({
  id: 'camadas', level: 3, title: 'Camadas, stackup e materiais', time: '30 min',
  summary: 'Como uma PCB é feita por dentro e quando usar 2 ou 4 camadas.',
  objectives: ['Conhecer as camadas físicas de uma PCB', 'Escolher stackup e espessura', 'Usar vias e planos de massa'],
  body: `
<figure>
<svg viewBox="0 0 620 220" width="620" role="img" aria-label="Corte transversal de uma PCB de 4 camadas">
  <rect x="60" y="20" width="420" height="8" fill="var(--silk)" opacity=".9"/><text class="svg-m" x="490" y="28">Serigrafia</text>
  <rect x="60" y="28" width="420" height="10" fill="#1f7a4a"/><text class="svg-m" x="490" y="38">Máscara de solda</text>
  <rect x="60" y="38" width="420" height="8" class="svg-cuf"/><text class="svg-m" x="490" y="47">L1 Cobre — sinais</text>
  <rect x="60" y="46" width="420" height="30" fill="#c9b98a" opacity=".55"/><text class="svg-m" x="490" y="66">Prepreg</text>
  <rect x="60" y="76" width="420" height="8" class="svg-cuf"/><text class="svg-m" x="490" y="84">L2 Cobre — GND</text>
  <rect x="60" y="84" width="420" height="56" fill="#b9a978" opacity=".6"/><text class="svg-m" x="490" y="116">Core FR‑4</text>
  <rect x="60" y="140" width="420" height="8" class="svg-cuf"/><text class="svg-m" x="490" y="148">L3 Cobre — alimentação</text>
  <rect x="60" y="148" width="420" height="30" fill="#c9b98a" opacity=".55"/><text class="svg-m" x="490" y="168">Prepreg</text>
  <rect x="60" y="178" width="420" height="8" class="svg-cuf"/><text class="svg-m" x="490" y="186">L4 Cobre — sinais</text>
  <rect x="60" y="186" width="420" height="10" fill="#1f7a4a"/>
  <rect x="200" y="30" width="14" height="164" fill="var(--gold)" opacity=".85"/><text class="svg-m" x="207" y="212" text-anchor="middle">via</text>
</svg>
<figcaption>FIG 14.1 — Stackup típico de 4 camadas, 1,6 mm. Numa placa de 2 camadas só existem L1 e L4 à volta de um core.</figcaption>
</figure>
<h2>Camadas físicas</h2>
<ul>
<li><b>Cobre</b>: normalmente 1 oz (35 µm). 2 oz para correntes altas.</li>
<li><b>Dielétrico FR‑4</b>: fibra de vidro + epóxi. Espessura total padrão 1,6 mm. Para <b>conectores de borda de cartucho</b> a espessura é crítica: muitos conectores retro usam 1,2 mm ou 1,6 mm — confirma.</li>
<li><b>Máscara de solda</b>: o verniz verde (ou preto, roxo…) que isola o cobre e impede pontes.</li>
<li><b>Serigrafia</b>: texto e contornos em branco.</li>
<li><b>Acabamento</b>: HASL (estanho, barato), ENIG (níquel‑ouro, plano — ideal para QFN e pads de botões), <b>ouro duro</b> (contactos de cartucho com muitas inserções).</li>
</ul>
<h2>2 ou 4 camadas?</h2>
<div data-tool="stackup"></div>
<div class="tbl-wrap"><table>
<tr><th></th><th>2 camadas</th><th>4 camadas</th></tr>
<tr><td>Custo</td><td>Mais barato</td><td>Hoje em dia ligeiramente mais caro nos fabricantes asiáticos</td></tr>
<tr><td>Plano de massa</td><td>Partilhado com sinais, fragmentado</td><td>Plano contínuo dedicado em L2</td></tr>
<tr><td>Ruído/EMC</td><td>Mais difícil</td><td>Muito melhor</td></tr>
<tr><td>USB/sinais rápidos</td><td>Possível com cuidado</td><td>Impedância controlada fácil</td></tr>
<tr><td>Recomendação</td><td>Comandos, cartuchos simples</td><td><b>Placa principal da consola</b></td></tr>
</table></div>
<h2>Vias</h2>
<ul>
<li><b>Through‑hole via</b>: atravessa todas as camadas. Padrão e barata.</li>
<li><b>Blind/buried vias</b>: só entre algumas camadas. Caras — evita até seres pro com BGA.</li>
<li><b>Via‑in‑pad</b>: via dentro de um pad (QFN/BGA). Precisa de ser preenchida e tapada, senão a solda escorre.</li>
<li><b>Stitching vias</b>: muitas vias de GND a unir planos de massa das várias camadas. Coloca-as ao longo das bordas e junto às vias de sinal.</li>
</ul>
<div class="callout"><b class="t">Plano de massa</b><p>Um plano de GND contínuo é o melhor investimento numa PCB: dá um caminho de retorno de baixa impedância a todos os sinais, reduz ruído e emissões. Evita cortá-lo com pistas — numa placa de 2 camadas, põe as pistas na camada de cima e mantém a de baixo o mais sólida possível.</p></div>`,
  quiz: [
    { q: 'Qual o acabamento mais indicado para contactos de cartucho com muitas inserções?', o: ['HASL', 'Ouro duro (hard gold)', 'Sem acabamento', 'OSP'], a: 1, e: 'O ouro duro resiste ao desgaste mecânico de milhares de inserções.' },
    { q: 'Numa placa de 4 camadas, qual é o uso típico da camada L2?', o: ['Sinais de áudio', 'Plano de massa contínuo', 'Serigrafia', 'Nenhum'], a: 1, e: 'GND em L2, imediatamente abaixo dos sinais de L1.' },
    { q: 'Qual é a espessura padrão de uma PCB?', o: ['0,4 mm', '1,0 mm', '1,6 mm', '3,2 mm'], a: 2, e: '1,6 mm é o padrão; mas confirma a espessura exigida pelo conector de cartucho.' }
  ]
});

M({
  id: 'layout', level: 3, title: 'Regras de layout profissional', time: '45 min',
  summary: 'Posicionamento, largura de pistas, retorno de corrente, USB, cristais e EMC.',
  objectives: ['Posicionar componentes pela ordem certa', 'Dimensionar pistas para a corrente', 'Rotear USB e sinais rápidos corretamente'],
  body: `
<h2>Ordem de trabalho</h2>
<ol class="steps">
<li><b>Mecânica primeiro:</b> contorno da placa, furos de fixação, posição do ecrã, botões, USB‑C, slot do cartucho, interruptor, altifalante. Estes estão fixos pela caixa.</li>
<li><b>Componentes críticos:</b> MCU, flash QSPI (≤ 10 mm do MCU), cristal (≤ 5 mm), reguladores.</li>
<li><b>Desacoplamento:</b> cada condensador de 100 nF junto ao seu pino.</li>
<li><b>Pistas críticas:</b> USB, QSPI, cristal, alimentação.</li>
<li><b>Restantes sinais</b>, depois <b>planos de cobre</b> (zonas) e <b>stitching vias</b>.</li>
<li><b>Serigrafia:</b> referências legíveis, pino 1, polaridades, nome, revisão, pinout dos conectores de teste.</li>
</ol>
<h2>Largura de pista vs corrente</h2>
<p>As pistas aquecem com a corrente. A norma IPC‑2221 dá uma estimativa:</p>
<div data-tool="trace"></div>
<h2>Retorno de corrente</h2>
<p>Toda a corrente que sai volta pela massa — e em alta frequência volta <b>diretamente por baixo da pista</b> no plano de GND. Se cortares o plano por baixo de uma pista rápida, o retorno dá a volta, forma uma antena em loop e gera ruído/EMI.</p>
<div class="callout bad"><b class="t">Nunca</b><p>Passar pistas rápidas (SPI do ecrã, QSPI, USB) por cima de cortes ou divisões no plano de massa.</p></div>
<h2>USB</h2>
<ul>
<li>D+ e D− como <b>par diferencial</b> de 90 Ω: pistas paralelas, mesmo comprimento (diferença &lt; 1–2 mm em USB Full Speed), poucas vias.</li>
<li>Resistências série de 27 Ω (RP2040) junto ao chip.</li>
<li>Díodo ESD (USBLC6‑2SC6) junto ao conector.</li>
<li>USB‑C: resistências de <b>5,1 kΩ</b> de CC1 e CC2 para GND (separadas!), senão carregadores USB‑C não fornecem 5 V.</li>
</ul>
<h2>Cristal</h2>
<ul>
<li>O mais perto possível do MCU, pistas curtas e simétricas.</li>
<li>Rodeado de massa (guard ring de GND), sem sinais a passar por baixo.</li>
<li>Condensadores de carga encostados ao cristal.</li>
</ul>
<h2>Regras gerais</h2>
<ul class="checklist">
<li><input type="checkbox" aria-label="feito"><span>Ângulos a 45° (os 90° não são um problema elétrico a estas frequências, mas os 45° são mais limpos e curtos).</span></li>
<li><input type="checkbox" aria-label="feito"><span>Separa zonas: digital, analógico (áudio), potência (regulador comutado). Uma só massa contínua, mas componentes agrupados.</span></li>
<li><input type="checkbox" aria-label="feito"><span>Indutor e condensadores do buck‑boost compactos, loop de comutação mínimo (segue o layout recomendado da ficha técnica).</span></li>
<li><input type="checkbox" aria-label="feito"><span>Pad térmico do QFN ligado a GND com várias vias.</span></li>
<li><input type="checkbox" aria-label="feito"><span>Pontos de teste (test points) em 3V3, VBAT, GND, SWD, UART, e sinais principais.</span></li>
<li><input type="checkbox" aria-label="feito"><span>Fiduciais (3 marcas de cobre) se a placa for montada por máquina.</span></li>
<li><input type="checkbox" aria-label="feito"><span>Nada de componentes altos debaixo do ecrã; respeita a "keep‑out" do conector flex.</span></li>
<li><input type="checkbox" aria-label="feito"><span>Corre DRC com zero erros. Revê cada aviso.</span></li>
</ul>`,
  quiz: [
    { q: 'Que resistências precisas num conector USB‑C só de alimentação/USB 2.0?', o: ['Nenhuma', '5,1 kΩ de CC1 e CC2 para GND, separadas', '1 kΩ entre D+ e D−', '27 Ω no VBUS'], a: 1, e: 'Identificam a placa como dispositivo (sink); sem elas os carregadores USB‑C não ligam os 5 V.' },
    { q: 'Por onde regressa a corrente de alta frequência de uma pista?', o: ['Pelo caminho mais curto em linha reta', 'Diretamente por baixo da pista, no plano de referência', 'Pela pista de alimentação', 'Pelo ar'], a: 1, e: 'Pelo caminho de menor impedância, que acompanha a pista.' },
    { q: 'Qual é a primeira coisa a posicionar numa PCB de consola?', o: ['As resistências', 'Os componentes mecânicos fixos pela caixa', 'A serigrafia', 'Os test points'], a: 1, e: 'Ecrã, botões, conectores e furos ditam onde tudo o resto pode ir.' }
  ]
});

M({
  id: 'alimentacao', level: 3, title: 'Alimentação e bateria', time: '40 min',
  summary: 'USB‑C, LiPo, carregador, power path, proteção e cálculo de autonomia.',
  objectives: ['Desenhar uma árvore de alimentação completa', 'Carregar uma LiPo em segurança', 'Calcular autonomia'],
  body: `
<h2>Árvore de alimentação da PIXEL‑1</h2>
<figure>
<svg viewBox="0 0 700 200" width="700" role="img" aria-label="Árvore de alimentação">
  <rect class="svg-box" x="10" y="20" width="100" height="44" rx="6"/><text class="svg-t" x="60" y="47" text-anchor="middle">USB‑C 5V</text>
  <rect class="svg-box" x="150" y="20" width="120" height="44" rx="6"/><text class="svg-t" x="210" y="40" text-anchor="middle">Carregador</text><text class="svg-m" x="210" y="55" text-anchor="middle">MCP73831</text>
  <rect class="svg-box" x="150" y="120" width="120" height="44" rx="6"/><text class="svg-t" x="210" y="140" text-anchor="middle">LiPo 1S</text><text class="svg-m" x="210" y="155" text-anchor="middle">3,0–4,2 V + PCM</text>
  <rect class="svg-box" x="320" y="70" width="120" height="44" rx="6" style="stroke:var(--gold)"/><text class="svg-t" x="380" y="90" text-anchor="middle">Power path</text><text class="svg-m" x="380" y="105" text-anchor="middle">Schottky + P‑MOS</text>
  <rect class="svg-box" x="480" y="70" width="90" height="44" rx="6"/><text class="svg-t" x="525" y="90" text-anchor="middle">Interruptor</text><text class="svg-m" x="525" y="105" text-anchor="middle">ON/OFF</text>
  <rect class="svg-box" x="600" y="20" width="90" height="44" rx="6" style="stroke:var(--copper)"/><text class="svg-t" x="645" y="40" text-anchor="middle">LDO 3V3</text><text class="svg-m" x="645" y="55" text-anchor="middle">MCU, ecrã</text>
  <rect class="svg-box" x="600" y="120" width="90" height="44" rx="6"/><text class="svg-t" x="645" y="140" text-anchor="middle">VSYS</text><text class="svg-m" x="645" y="155" text-anchor="middle">amp áudio</text>
  <path d="M110 42 H150 M210 64 V120 M110 42 H130 V92 H320 M270 142 H295 V92 M440 92 H480 M570 92 H585 V42 H600 M585 92 V142 H600" class="svg-cu"/>
</svg>
<figcaption>FIG 16.1 — USB carrega a bateria e alimenta o sistema; quando o cabo sai, a bateria assume sem reiniciar.</figcaption>
</figure>
<h2>Bateria LiPo / Li‑ion</h2>
<ul>
<li>Uma célula (1S): 3,7 V nominal, 4,2 V cheia, ~3,0 V vazia. <b>Nunca</b> descarregar abaixo de ~3,0 V nem carregar acima de 4,2 V.</li>
<li>Usa baterias <b>com circuito de proteção (PCM)</b> integrado: protege de sobrecarga, sobredescarga e curto.</li>
<li>Capacidade típica numa portátil: 1000–2000 mAh. Uma 18650 (2500–3500 mAh) se a caixa permitir.</li>
<li>Conector JST‑PH 2,0 mm — <b>confirma a polaridade</b>; não há padrão entre fornecedores.</li>
</ul>
<h2>Carregador</h2>
<div class="tbl-wrap"><table>
<tr><th>Chip</th><th>Corrente</th><th>Notas</th></tr>
<tr><td>MCP73831</td><td>até 500 mA (programável por resistência: I = 1000 V ÷ R<sub>PROG</sub>)</td><td>SOT‑23‑5, muito simples. 2 kΩ → 500 mA</td></tr>
<tr><td>TP4056</td><td>até 1 A</td><td>Barato, em módulos prontos</td></tr>
<tr><td>BQ24074 / BQ25895</td><td>1,5 A / 3 A</td><td>Power path integrado, I2C, mais profissional</td></tr>
</table></div>
<p>Regra: carrega a no máximo <b>1C</b> (1000 mAh → 1 A); 0,5C é mais seguro e prolonga a vida útil. Ativa o termístor NTC se o chip suportar.</p>
<h2>Power path</h2>
<p>Sem power path, quando ligas o USB o carregador tenta carregar a bateria <i>e</i> alimentar a consola ao mesmo tempo, e nunca termina a carga. A solução simples: um <b>MOSFET canal P</b> entre a bateria e VSYS com a gate ligada a VBUS, e um <b>díodo Schottky</b> de VBUS para VSYS. Com USB, o MOSFET desliga a bateria do sistema; sem USB, liga-a.</p>
<h2>Medir a bateria</h2>
<p>Divisor de tensão 100 kΩ/100 kΩ entre VBAT e GND → ADC. Lê <code>V = adc × 3,3 ÷ 4095 × 2</code>. Para não gastar bateria no divisor permanentemente, usa valores altos (≥ 100 kΩ) e um condensador de 100 nF no ponto do ADC.</p>
<h2>Autonomia</h2>
<div data-tool="battery"></div>
<div class="callout bad"><b class="t">Segurança LiPo</b><p>Não perfures, não dobres, não aqueças. Prevê espaço na caixa para a bateria inchar ligeiramente. Nunca deixes a carregar sem vigilância durante os testes do protótipo.</p></div>`,
  quiz: [
    { q: 'Qual a tensão máxima de carga de uma célula LiPo?', o: ['3,3 V', '3,7 V', '4,2 V', '5,0 V'], a: 2, e: 'Acima de 4,2 V a célula degrada-se e pode ficar perigosa.' },
    { q: 'Com o MCP73831, que resistência PROG dá 500 mA?', o: ['500 Ω', '2 kΩ', '10 kΩ', '100 kΩ'], a: 1, e: 'I = 1000/R → 1000/2000 = 0,5 A.' },
    { q: 'Para que serve o power path?', o: ['Para tocar música', 'Para a consola funcionar pelo USB enquanto a bateria carrega corretamente', 'Para medir corrente', 'Para o ecrã'], a: 1, e: 'Separa a alimentação do sistema da carga da bateria.' }
  ]
});

M({
  id: 'fabrico', level: 3, title: 'Fabricar, montar e dar vida', time: '40 min',
  summary: 'Encomendar PCBs, montagem SMD (stencil, reflow, ar quente) e bring‑up.',
  objectives: ['Encomendar placas sem erros', 'Montar SMD com pasta e reflow', 'Fazer o primeiro arranque metódico'],
  body: `
<h2>Encomendar</h2>
<ol class="steps">
<li>Exporta Gerbers + furação em ZIP. Abre num visualizador de Gerbers e confirma cada camada.</li>
<li>No fabricante: camadas, espessura (1,6 mm ou a do conector do cartucho), cor da máscara, acabamento (HASL/ENIG), quantidade (normalmente 5 é o mínimo).</li>
<li>Para cartuchos: pede <b>chanfro de borda (edge bevelling / gold fingers)</b> a 30–45° e ouro duro nos dedos.</li>
<li>Montagem (PCBA): envia BOM e CPL. Revê a pré‑visualização de rotação de cada componente — rotações erradas no CPL são muito comuns.</li>
<li>Encomenda também um <b>stencil</b> (máscara de aço) se fores montar SMD em casa.</li>
</ol>
<h2>Montagem SMD em casa</h2>
<ol class="steps">
<li>Fixa a PCB com placas de suporte da mesma espessura. Alinha o stencil.</li>
<li>Espalha pasta de solda com uma espátula num movimento firme a 45°. Levanta o stencil a direito.</li>
<li>Coloca os componentes com pinça ou caneta de vácuo, dos mais pequenos aos maiores.</li>
<li>Reflow: placa de aquecimento, forno de reflow ou ar quente. Perfil típico (sem chumbo): pré‑aquecimento 150–180 °C ~90 s, pico 235–245 °C ~30–60 s acima de 217 °C, arrefecimento natural.</li>
<li>Inspeciona com microscópio. Corrige pontes no QFN com fluxo e ferro.</li>
<li>Solda os componentes THT (conectores, interruptor) no fim, à mão.</li>
</ol>
<h2>Bring‑up: o primeiro arranque</h2>
<p>Nunca ligues uma placa nova diretamente à bateria. Segue sempre esta ordem:</p>
<ul class="checklist">
<li><input type="checkbox" aria-label="feito"><span>Inspeção visual: polaridades (LEDs, díodos, eletrolíticos), pino 1 dos chips, pontes.</span></li>
<li><input type="checkbox" aria-label="feito"><span>Sem alimentação: resistência entre VBUS–GND, VSYS–GND e 3V3–GND (não deve ser ~0 Ω).</span></li>
<li><input type="checkbox" aria-label="feito"><span>Fonte de bancada a 5 V, limite de 100 mA, ligada ao VBUS. Mede o consumo.</span></li>
<li><input type="checkbox" aria-label="feito"><span>Mede 3V3 e 1V1 (DVDD). Toca nos chips: algo quente demais = problema.</span></li>
<li><input type="checkbox" aria-label="feito"><span>Liga o USB ao PC com BOOTSEL: aparece a unidade "RPI‑RP2"? O MCU, cristal e USB funcionam.</span></li>
<li><input type="checkbox" aria-label="feito"><span>Carrega firmware de teste: LED, depois UART/printf, depois cada periférico um a um (ecrã, botões, áudio, cartucho).</span></li>
<li><input type="checkbox" aria-label="feito"><span>Só no fim: bateria e teste de carga, com vigilância.</span></li>
<li><input type="checkbox" aria-label="feito"><span>Regista todos os erros num ficheiro "errata rev‑A" para corrigir na rev‑B.</span></li>
</ul>
<div class="callout"><b class="t">Retrabalho</b><p>Esqueceste uma ligação? Um "bodge wire" (fio esmaltado de 0,1–0,2 mm) resolve. Pista a mais? Corta com x‑ato e raspa. Todas as rev‑A têm fios. É normal.</p></div>`,
  quiz: [
    { q: 'O que é o ficheiro CPL?', o: ['Lista de preços', 'Lista de posições e rotações de cada componente para montagem automática', 'Ficheiro de furação', 'O esquema'], a: 1, e: 'Component Placement List — a máquina pick‑and‑place usa-o.' },
    { q: 'Qual o primeiro teste elétrico de uma placa nova?', o: ['Ligar a bateria', 'Medir resistência entre alimentação e GND sem tensão aplicada', 'Jogar', 'Ligar a 12 V'], a: 1, e: 'Deteta curtos antes de qualquer energia entrar.' },
    { q: 'Se o RP2040 aparece como unidade "RPI‑RP2" no PC, o que já confirmaste?', o: ['O ecrã', 'MCU, cristal, alimentação e USB funcionam', 'O áudio', 'A bateria'], a: 1, e: 'O bootloader em ROM precisa de tudo isso para enumerar por USB.' }
  ]
});

/* ===== NÍVEL 4 — PRO ===== */
M({
  id: 'cartuchos', level: 4, title: 'Cartuchos: tudo por dentro', time: '50 min',
  summary: 'ROM, barramentos, mapa de memória, conector de borda, saves e cartuchos modernos.',
  objectives: ['Perceber a arquitetura de um cartucho retro', 'Desenhar o conector de borda e o pinout', 'Desenhar um cartucho moderno com flash SPI'],
  body: `
<p>Um cartucho é uma PCB que se liga diretamente aos barramentos da consola. Nas consolas retro, a ROM do cartucho fica literalmente "dentro" do mapa de memória do CPU: o CPU lê o jogo como se fosse a sua própria memória.</p>
<h2>Cartucho retro (barramento paralelo)</h2>
<figure>
<svg viewBox="0 0 680 260" width="680" role="img" aria-label="Arquitetura de cartucho retro">
  <rect class="svg-box" x="10" y="60" width="130" height="140" rx="8" style="stroke:var(--copper)"/><text class="svg-t" x="75" y="125" text-anchor="middle">CPU</text><text class="svg-m" x="75" y="142" text-anchor="middle">consola</text>
  <path d="M140 90 H300 M140 130 H300 M140 170 H300" class="svg-cu"/>
  <text class="svg-m" x="220" y="84" text-anchor="middle">A0–A15 endereços (16)</text>
  <text class="svg-m" x="220" y="124" text-anchor="middle">D0–D7 dados (8)</text>
  <text class="svg-m" x="220" y="164" text-anchor="middle">/RD /WR /CS controlo</text>
  <rect x="300" y="40" width="16" height="180" fill="var(--gold)"/>
  <text class="svg-m" x="308" y="235" text-anchor="middle">conector</text>
  <rect x="316" y="30" width="350" height="200" rx="10" fill="none" stroke="var(--line2)" stroke-dasharray="5 4"/>
  <text class="svg-m" x="650" y="48" text-anchor="end">PCB do cartucho</text>
  <path d="M316 90 H380 M316 130 H380 M316 170 H360 V200 H380" class="svg-cu"/>
  <rect class="svg-box" x="380" y="66" width="110" height="84" rx="6"/><text class="svg-t" x="435" y="105" text-anchor="middle">ROM</text><text class="svg-m" x="435" y="122" text-anchor="middle">o jogo</text>
  <rect class="svg-box" x="380" y="176" width="110" height="40" rx="6"/><text class="svg-t" x="435" y="201" text-anchor="middle">Mapper</text>
  <rect class="svg-box" x="530" y="66" width="110" height="60" rx="6"/><text class="svg-t" x="585" y="92" text-anchor="middle">SRAM</text><text class="svg-m" x="585" y="108" text-anchor="middle">saves</text>
  <rect class="svg-box" x="530" y="150" width="110" height="40" rx="6"/><text class="svg-t" x="585" y="175" text-anchor="middle">Pilha CR2032</text>
  <path d="M490 108 H530 M490 196 H510 V108 M585 126 V150" class="svg-cu"/>
</svg>
<figcaption>FIG 18.1 — Cartucho retro: ROM + mapper + SRAM com pilha, tudo pendurado nos barramentos do CPU.</figcaption>
</figure>
<h3>Os sinais</h3>
<ul>
<li><b>Endereços (A0–A15)</b>: o CPU diz "quero o byte nº X". 16 linhas = 64 KB endereçáveis.</li>
<li><b>Dados (D0–D7)</b>: o byte viaja aqui, nos dois sentidos.</li>
<li><b>/RD, /WR</b>: leitura ou escrita (a barra indica ativo a baixo).</li>
<li><b>/CS, /OE, /CE</b>: ativam o chip certo. A <b>descodificação de endereços</b> (com um 74HC138 ou lógica) decide que chip responde a cada zona.</li>
</ul>
<h2>Mapa de memória</h2>
<p>Exemplo simplificado de uma consola de 8 bits com um CPU de 16 bits de endereço:</p>
<div data-tool="memmap"></div>
<h2>Conector de borda (edge connector)</h2>
<p>O cartucho não precisa de conector próprio: os <b>dedos de ouro</b> são pads de cobre na borda da PCB que entram num slot fêmea na consola.</p>
<ul class="checklist">
<li><input type="checkbox" aria-label="feito"><span>Escolhe primeiro o conector fêmea (slot) e respeita o seu passo (2,54 mm na NES, 2,5 mm no SNES, 1,5 mm no Game Boy) e a espessura de PCB que aceita.</span></li>
<li><input type="checkbox" aria-label="feito"><span>Pads retangulares em ambas as faces (se o slot for de dois lados), sem máscara de solda e sem serigrafia nos dedos.</span></li>
<li><input type="checkbox" aria-label="feito"><span><b>GND e VCC mais longos</b> que os sinais: ligam primeiro e desligam por último — protege contra inserção "a quente".</span></li>
<li><input type="checkbox" aria-label="feito"><span>Chave mecânica (key/entalhe) para impedir inserção ao contrário.</span></li>
<li><input type="checkbox" aria-label="feito"><span>Chanfro (bevel) de 30–45° e acabamento de ouro duro. Sem vias nos dedos.</span></li>
<li><input type="checkbox" aria-label="feito"><span>Pistas a sair dos dedos para dentro da placa, nunca pela borda.</span></li>
<li><input type="checkbox" aria-label="feito"><span>Pino de deteção de cartucho (CART_DET): um contacto ligado a GND no cartucho e com pull‑up na consola.</span></li>
<li><input type="checkbox" aria-label="feito"><span>Díodos ESD nas linhas da consola — os contactos estão expostos ao dedo do jogador.</span></li>
</ul>
<h2>Guardar jogos (saves)</h2>
<div class="tbl-wrap"><table>
<tr><th>Tecnologia</th><th>Interface</th><th>Prós</th><th>Contras</th></tr>
<tr><td>SRAM + pilha CR2032</td><td>Paralelo</td><td>Rápida, autêntica</td><td>A pilha morre em 10–20 anos e os saves perdem-se</td></tr>
<tr><td>EEPROM (24LC256)</td><td>I2C</td><td>Sem pilha, barata</td><td>Lenta a escrever (~5 ms por página), ~1 M ciclos</td></tr>
<tr><td>FRAM (MB85RC256V, FM25V02)</td><td>I2C / SPI</td><td>Rápida, 10¹² ciclos, sem pilha</td><td>Mais cara</td></tr>
<tr><td>Setor da flash SPI</td><td>SPI</td><td>Zero componentes extra</td><td>Apagar por setores de 4 KB; gerir desgaste</td></tr>
</table></div>
<h2>Cartucho moderno para a PIXEL‑1</h2>
<p>Num microcontrolador moderno não ligamos o barramento do CPU ao cartucho; usamos <b>SPI</b> — só 6 sinais. O cartucho tem uma flash SPI com o jogo e uma FRAM para saves.</p>
<div class="tbl-wrap"><table>
<tr><th>Pino</th><th>Sinal</th><th>Notas</th></tr>
<tr><td>1</td><td>GND</td><td>Dedo mais longo</td></tr>
<tr><td>2</td><td>3V3</td><td>Dedo mais longo, fusível rearmável/limitação de corrente na consola</td></tr>
<tr><td>3</td><td>CART_SCK</td><td>SPI1 SCK</td></tr>
<tr><td>4</td><td>CART_MOSI</td><td>SPI1 TX</td></tr>
<tr><td>5</td><td>CART_MISO</td><td>SPI1 RX</td></tr>
<tr><td>6</td><td>CART_CS_ROM</td><td>Seleciona a flash W25Q128 (16 MB)</td></tr>
<tr><td>7</td><td>CART_CS_SAVE</td><td>Seleciona a FRAM de saves</td></tr>
<tr><td>8</td><td>CART_DET</td><td>Ligado a GND no cartucho</td></tr>
<tr><td>9–10</td><td>GND</td><td>Massa extra entre sinais</td></tr>
</table></div>
<p>Lado do cartucho: W25Q128JVSIQ (SOIC‑8), FRAM FM25V02A (SOIC‑8), dois condensadores de 100 nF, resistências de pull‑up de 10 kΩ nos dois CS (para os chips ficarem desselecionados durante a inserção) e um LED opcional. Uma PCB de 2 camadas, 1,6 mm (ou a espessura do slot), ENIG ou ouro duro nos dedos.</p>
<h3>Formato do cabeçalho do jogo</h3>
<pre><code><span class="c">// Primeiros 64 bytes da flash do cartucho</span>
<span class="k">typedef struct</span> {
    <span class="k">char</span>     magic[<span class="n">4</span>];      <span class="c">// "PXL1"</span>
    <span class="k">uint16_t</span> version;       <span class="c">// formato do cabeçalho</span>
    <span class="k">uint16_t</span> flags;         <span class="c">// bit0: tem save</span>
    <span class="k">char</span>     title[<span class="n">32</span>];     <span class="c">// nome do jogo</span>
    <span class="k">uint32_t</span> entry_offset;  <span class="c">// onde começa o código/dados</span>
    <span class="k">uint32_t</span> size;          <span class="c">// tamanho total</span>
    <span class="k">uint32_t</span> crc32;         <span class="c">// verificação de integridade</span>
    <span class="k">uint8_t</span>  reserved[<span class="n">12</span>];
} cart_header_t;   <span class="c">// 64 bytes</span></code></pre>
<p>Podes até usar um <b>cartão microSD</b> com adaptador em forma de cartucho, ou um cartucho com um RP2040 próprio (cartucho "inteligente" que emula vários mappers — é assim que funcionam muitos flashcarts modernos).</p>`,
  quiz: [
    { q: 'Porque é que os dedos de GND e VCC devem ser mais longos?', o: ['Por estética', 'Para ligarem primeiro e desligarem por último na inserção', 'Para levarem mais corrente', 'Para o chanfro'], a: 1, e: 'Garante referência e alimentação antes de os sinais tocarem, evitando latch‑up e corrupção.' },
    { q: 'Qual é a vantagem da FRAM sobre a SRAM com pilha para saves?', o: ['É mais lenta', 'Não precisa de pilha e suporta quase infinitos ciclos de escrita', 'É paralela', 'É mais barata sempre'], a: 1, e: 'FRAM é não volátil e com ~10¹² ciclos de escrita.' },
    { q: 'Quantos bytes consegue endereçar um barramento de 16 linhas de endereço?', o: ['16', '256', '65 536 (64 KB)', '16 MB'], a: 2, e: '2¹⁶ = 65 536 endereços.' }
  ]
});

M({
  id: 'mappers', level: 4, title: 'Bank switching e mappers', time: '35 min',
  summary: 'Como jogos de 512 KB cabiam num CPU que só via 32 KB.',
  objectives: ['Perceber bank switching', 'Implementar um mapper simples', 'Conhecer mappers históricos'],
  body: `
<p>O 6502 da NES só tinha 32 KB de espaço para a ROM do jogo ($8000–$FFFF). Mas jogos como Super Mario Bros. 3 tinham 384 KB. A solução: o <b>mapper</b>, um chip no cartucho que troca qual "página" (banco) da ROM está visível numa janela do mapa de memória.</p>
<div data-tool="bank"></div>
<div data-tool="mappers"></div>
<h2>Como funciona</h2>
<div data-diagram="bank"></div>
<ol>
<li>A ROM grande é dividida em bancos (ex.: 16 KB cada).</li>
<li>O CPU escreve um número num endereço da zona da ROM (que normalmente é só de leitura). O mapper interceta essa escrita e guarda-a num registo.</li>
<li>Os bits desse registo tornam-se as linhas de endereço altas da ROM (A14, A15, A16…).</li>
<li>A partir daí, as leituras na janela vêm do banco escolhido.</li>
</ol>
<pre><code><span class="c">; 6502 — mudar para o banco 3 (mapper UxROM)</span>
    <span class="k">LDA</span> #<span class="n">$03</span>
    <span class="k">STA</span> <span class="n">$8000</span>      <span class="c">; escrita na ROM → mapper guarda o banco</span>
    <span class="k">JSR</span> <span class="n">$8100</span>      <span class="c">; agora $8000-$BFFF mostra o banco 3</span></code></pre>
<h2>Implementar em hardware</h2>
<p>Um mapper UxROM cabe em 2 chips: um <b>74HC161</b> ou <b>74HC377</b> (registo/latch) que guarda o banco quando há uma escrita em $8000–$FFFF, e um <b>74HC32</b> (portas OR) que força as linhas altas a 1 na janela fixa ($C000–$FFFF, último banco). Mappers complexos usavam chips dedicados ou, hoje, uma <b>CPLD/FPGA</b> pequena.</p>
<div class="tbl-wrap"><table>
<tr><th>Mapper (NES)</th><th>Capacidade</th><th>Ideia</th></tr>
<tr><td>NROM</td><td>32 KB PRG + 8 KB CHR</td><td>Sem mapper (Super Mario Bros.)</td></tr>
<tr><td>UxROM</td><td>até 256 KB PRG (4 MB em variantes)</td><td>Janela de 16 KB trocável + 16 KB fixa</td></tr>
<tr><td>CNROM</td><td>32 KB PRG + 32 KB CHR</td><td>Troca só os gráficos</td></tr>
<tr><td>MMC1</td><td>até 512 KB PRG + SRAM</td><td>Registo série de 5 bits; Zelda, Metroid</td></tr>
<tr><td>MMC3</td><td>até 512 KB PRG + 256 KB CHR</td><td>Bancos de 8 KB + contador de scanlines para IRQ (SMB3)</td></tr>
</table></div>
<h2>E no RP2040?</h2>
<p>Com flash SPI não precisas de bank switching em hardware: lês o byte que quiseres pelo endereço de 24 bits. Mas o conceito volta como <b>gestão de memória</b>: carregas para a RAM só o nível atual (um "banco" lógico), porque 16 MB de jogo não cabem em 264 KB de RAM. É <i>bank switching</i> por software.</p>`,
  quiz: [
    { q: 'O que faz um mapper?', o: ['Desenha mapas no ecrã', 'Troca qual banco da ROM está visível na janela de memória do CPU', 'Gera som', 'Lê os comandos'], a: 1, e: 'Expande a memória para lá do limite de endereçamento do CPU.' },
    { q: 'Como é que o CPU diz ao mapper que banco quer?', o: ['Por USB', 'Escrevendo um valor num endereço da zona da ROM', 'Com o comando', 'Desligando a consola'], a: 1, e: 'A escrita é intercetada pelo registo do mapper.' },
    { q: 'Numa consola com flash SPI, o bank switching torna‑se:', o: ['Impossível', 'Gestão por software do que é carregado na RAM', 'Obrigatório em hardware', 'Irrelevante para gráficos'], a: 1, e: 'Carregas níveis e assets para RAM conforme necessário.' }
  ]
});

M({
  id: 'firmware', level: 4, title: 'Firmware da consola', time: '45 min',
  summary: 'Arranque, menu, carregar cartuchos, game loop, tempos e uso dos dois núcleos.',
  objectives: ['Estruturar o firmware em camadas', 'Escrever um game loop a 60 FPS', 'Validar e carregar um cartucho'],
  body: `
<h2>Arquitetura em camadas</h2>
<div data-diagram="layers"></div>
<div class="tbl-wrap"><table>
<tr><th>Camada</th><th>Responsabilidade</th></tr>
<tr><td>HAL (drivers)</td><td>SPI, DMA, PWM, GPIO — fala com o hardware</td></tr>
<tr><td>Serviços</td><td>Vídeo (framebuffer/sprites), áudio (mixer), input (comandos), armazenamento (cartucho, saves)</td></tr>
<tr><td>Sistema</td><td>Arranque, menu, deteção de cartucho, definições, bateria</td></tr>
<tr><td>API do jogo</td><td><code>px_draw_sprite()</code>, <code>px_btn()</code>, <code>px_sfx()</code>… o que o programador do jogo vê</td></tr>
<tr><td>Jogo</td><td><code>init()</code>, <code>update()</code>, <code>draw()</code></td></tr>
</table></div>
<h2>Sequência de arranque</h2>
<ol class="steps">
<li>Inicializa relógios, alimentação do ecrã e retroiluminação com fade (evita flash branco).</li>
<li>Mostra o logótipo de arranque.</li>
<li>Lê <code>CART_DET</code>. Se houver cartucho: lê os 64 bytes do cabeçalho, confirma o <code>magic</code> e o CRC32.</li>
<li>Se válido: carrega o jogo. Se não: mostra o menu do sistema (jogos internos, definições, teste de hardware).</li>
<li>Arranca o núcleo 1 com o áudio e o envio do ecrã por DMA.</li>
</ol>
<h2>Game loop com tempo fixo</h2>
<pre><code><span class="k">#define</span> FRAME_US <span class="n">16667</span>   <span class="c">// 60 FPS</span>

<span class="k">void</span> run_game(<span class="k">const</span> game_t *g) {
    g->init();
    <span class="k">uint64_t</span> next = time_us_64();
    <span class="k">while</span> (<span class="k">true</span>) {
        input_poll();                 <span class="c">// lê comandos uma vez por frame (debounce grátis)</span>
        g->update();                  <span class="c">// lógica, física, colisões</span>
        gfx_wait_buffer_free();       <span class="c">// espera que o DMA largue o buffer</span>
        g->draw();                    <span class="c">// desenha no back buffer</span>
        gfx_swap();                   <span class="c">// núcleo 1 envia para o ecrã</span>
        next += FRAME_US;
        <span class="k">int64_t</span> wait = next - time_us_64();
        <span class="k">if</span> (wait > <span class="n">0</span>) sleep_us(wait);
        <span class="k">else</span> next = time_us_64();      <span class="c">// atrasou: não tentes recuperar frames</span>
    }
}</code></pre>
<h2>Dividir trabalho pelos dois núcleos</h2>
<pre><code><span class="c">// Núcleo 1: vídeo e áudio</span>
<span class="k">void</span> core1_main(<span class="k">void</span>) {
    <span class="k">while</span> (<span class="k">true</span>) {
        <span class="k">uint32_t</span> buf = multicore_fifo_pop_blocking();  <span class="c">// espera por um frame</span>
        st7789_dma_send((<span class="k">uint16_t</span>*)buf, W * H);
        audio_fill_buffers();
    }
}
<span class="c">// No arranque: multicore_launch_core1(core1_main);</span></code></pre>
<h2>Otimização (pro)</h2>
<ul>
<li>Funções críticas em RAM (<code>__not_in_flash_func()</code>): código na flash QSPI é mais lento quando falha a cache XIP.</li>
<li>Usa aritmética de ponto fixo (16.16) no M0+ — não tem FPU.</li>
<li>Mede o tempo de cada fase com um GPIO e o analisador lógico: alto no início de <code>update()</code>, baixo no fim.</li>
<li>Overclock moderado (ex.: 200 MHz) é comum no RP2040, mas testa a estabilidade e a flash.</li>
<li>Coloca sprites e tilemaps em formatos pré‑convertidos (RGB565 ou indexado) gerados por um script no PC.</li>
</ul>
<h2>Ferramentas de jogos</h2>
<p>Cria um script (Python) que converte PNG → dados C ou binário de cartucho, e um "flasher" que grava a flash do cartucho através da própria consola ligada por USB. Os jogos podem ser escritos em C, ou podes embutir uma linguagem de script como Lua ou MicroPython para facilitar a vida a outros programadores.</p>`,
  quiz: [
    { q: 'Porque lês os botões uma vez por frame?', o: ['Por preguiça', 'Dá consistência e faz debounce natural (~16 ms)', 'Para gastar mais', 'É obrigatório'], a: 1, e: 'O intervalo de 16 ms é maior que o bounce típico dos contactos.' },
    { q: 'Porque se usa ponto fixo no RP2040?', o: ['Porque o Cortex‑M0+ não tem unidade de vírgula flutuante (FPU)', 'Porque é mais bonito', 'Porque o ecrã exige', 'Não se usa'], a: 0, e: 'Floats são emulados por software e são lentos no M0+.' },
    { q: 'Como validas um cartucho no arranque?', o: ['Pela cor', 'Lendo o cabeçalho, verificando o magic e o CRC32', 'Pelo peso', 'Não é preciso'], a: 1, e: 'Evita correr dados corrompidos ou cartuchos mal inseridos.' }
  ]
});

M({
  id: 'emulador', level: 4, title: 'Firmware de emulador: CHIP‑8', time: '55 min',
  summary: 'Escreve o núcleo de um emulador em C, testa‑o no PC e liga‑o ao cartucho PXL1 da consola.',
  objectives: ['Perceber o ciclo fetch‑decode‑execute', 'Implementar opcodes e o desenho XOR de sprites', 'Testar o núcleo no PC e ligá‑lo ao hardware'],
  body: `
<p>O <b>CHIP‑8</b> é uma máquina virtual de 1977 com 35 instruções, ideal para aprender a escrever um emulador. A PIXEL‑1 usa‑o como primeiro \"sistema\": o cartucho guarda um cabeçalho PXL1 e a ROM CHIP‑8 logo a seguir.</p>
<h2>1. Máquina virtual</h2>
<div class="tbl-wrap"><table>
<tr><th>Peça</th><th>Valor</th></tr>
<tr><td>Memória</td><td>4096 bytes; programa a partir de 0x200; fonte de dígitos a partir de 0x000</td></tr>
<tr><td>Registos</td><td>V0–VF (8 bits; VF é a flag), I (12 bits), PC</td></tr>
<tr><td>Pilha</td><td>16 endereços de retorno</td></tr>
<tr><td>Ecrã</td><td>64 × 32 pixéis a 1 bit</td></tr>
<tr><td>Temporizadores</td><td>atraso e som, descem a 60 Hz</td></tr>
</table></div>
<h2>2. O ciclo fetch‑decode‑execute</h2>
<pre><code><span class="c">// 1. Fetch: cada instrução tem 2 bytes</span>
<span class="k">uint16_t</span> op = mem[pc] &lt;&lt; <span class="n">8</span> | mem[pc + <span class="n">1</span>];
pc += <span class="n">2</span>;
<span class="c">// 2. Decode: separa os campos</span>
x = (op &gt;&gt; <span class="n">8</span>) &amp; <span class="n">0xF</span>;  y = (op &gt;&gt; <span class="n">4</span>) &amp; <span class="n">0xF</span>;  n = op &amp; <span class="n">0xF</span>;
kk = op &amp; <span class="n">0xFF</span>;  nnn = op &amp; <span class="n">0xFFF</span>;
<span class="c">// 3. Execute: um switch no nibble mais alto</span>
<span class="k">switch</span> (op &gt;&gt; <span class="n">12</span>) { <span class="k">case</span> <span class="n">0x6</span>: V[x] = kk; <span class="k">break</span>; <span class="c">/* ... */</span> }</code></pre>
<p>Experimenta já: o emulador abaixo faz exatamente isto. Podes avançar uma instrução de cada vez ou jogar os três jogos de exemplo da consola (Pong solo, Apanha e Cobra). Os jogos foram escritos de raiz para este curso, com um mini-assemblador incluído no pacote de firmware.</p>
<div data-tool="chip8"></div>
<h2>3. Desenhar com XOR</h2>
<p>A instrução <code>DXYN</code> desenha um sprite de N linhas, 8 pixéis por linha, na posição (VX, VY). Cada bit faz XOR com o ecrã; se algum pixel que estava aceso se apaga, <code>VF = 1</code>. É assim que os jogos detetam colisões.</p>
<pre><code><span class="k">for</span> (r = <span class="n">0</span>; r &lt; n; r++)
  <span class="k">for</span> (b = <span class="n">0</span>; b &lt; <span class="n">8</span>; b++)
    <span class="k">if</span> (mem[I + r] &amp; (<span class="n">0x80</span> &gt;&gt; b)) {
      p = &amp;fb[((py + r) % <span class="n">32</span>) * <span class="n">64</span> + (px + b) % <span class="n">64</span>];
      <span class="k">if</span> (*p) VF = <span class="n">1</span>;
      *p ^= <span class="n">1</span>;
    }</code></pre>
<h2>4. Testar no PC primeiro</h2>
<p>O núcleo (<code>chip8.c</code>) não conhece o hardware, por isso corre no PC. No pacote de firmware há testes automáticos: CRC32 do vetor padrão, soma com transporte, CALL/RET, uma ROM que desenha dígitos e os três jogos, jogados com teclas simuladas (a raquete move-se, o jogador anda, a cobra vira e reinicia ao bater).</p>
<pre><code>./tests/run_tests.sh</code></pre>
<div class="callout"><b class="t">Boa prática</b><p>Escreve testes pequenos para cada grupo de instruções antes de ligares o ecrã. Depurar um emulador num ecrã de 2,4\" sem testes é muito mais lento.</p></div>
<h2>5. Ligar ao cartucho</h2>
<ol class="steps">
<li><b>Ler o cabeçalho.</b><p style="margin:4px 0 6px">A consola lê os 64 bytes por SPI1 e valida <code>magic</code>, versão, intervalo e CRC32.</p></li>
<li><b>Carregar a ROM.</b><p style="margin:4px 0 6px">Copia os bytes de <code>entry_offset</code> a <code>size</code> para a memória CHIP‑8 em 0x200.</p></li>
<li><b>Game loop.</b><p style="margin:4px 0 6px">Por frame: lê os botões, executa cerca de 10 instruções, desce os temporizadores, desenha se houve alteração e espera 16,667 ms.</p></li>
<li><b>Criar o cartucho.</b><p style="margin:4px 0 6px"><code>python3 tools/make_cart.py jogo.ch8 \"Titulo\" jogo.pxl</code> e grava o ficheiro na flash do cartucho.</p></li>
</ol>
<p>Descarrega o código na página <a href="#/ficheiros">Ficheiros</a>. A parte de hardware (ecrã, botões, áudio) está escrita para o Pico SDK mas não foi corrida numa placa real: usa‑a como ponto de partida e ajusta.</p>
<h2>6. Para o futuro</h2>
<ul>
<li>Trocar o CHIP‑8 por um núcleo de Game Boy ou NES é o mesmo desenho com um CPU mais complexo.</li>
<li>Quanto mais complexo o sistema, mais RAM e velocidade precisas: vê a <a href="#/variantes">calculadora de variantes</a>.</li>
</ul>`,
  quiz: [
    { q: 'Quantos bytes tem cada instrução CHIP‑8?', o: ['1', '2', '4', 'Varia'], a: 1, e: 'Cada opcode tem 2 bytes, por isso o PC avança de 2 em 2.' },
    { q: 'O que significa VF = 1 depois de DXYN?', o: ['Erro de memória', 'Algum pixel aceso foi apagado: colisão', 'O ecrã está cheio', 'Fim do jogo'], a: 1, e: 'O XOR apagou um pixel que estava aceso.' },
    { q: 'Porque se testa o núcleo no PC antes do hardware?', o: ['Porque é obrigatório', 'Porque é mais rápido de depurar e não depende do ecrã nem da placa', 'Porque o RP2040 não corre C', 'Porque poupa energia'], a: 1, e: 'Código portátil com testes automáticos reduz horas de depuração em hardware.' }
  ]
});

M({
  id: 'retro', level: 4, title: 'Arquitetura retro: 6502 e Z80', time: '45 min',
  summary: 'Construir uma consola de 8 bits "a sério" com CPU, ROM, RAM e descodificação de endereços.',
  objectives: ['Ligar um CPU de 8 bits a ROM e RAM', 'Desenhar a descodificação de endereços', 'Perceber como funcionavam NES, Master System e Game Boy'],
  body: `
<p>Se queres ir ao fundo, constrói uma consola com um CPU de 8 bits real. O <b>W65C02S</b> (versão CMOS moderna do 6502, ainda fabricado pela WDC) e o <b>Z80</b> (cuja produção da Zilog terminou em 2024, mas há stock e clones) são os clássicos.</p>
<h2>O sistema mínimo</h2>
<div class="tbl-wrap"><table>
<tr><th>Chip</th><th>Função</th></tr>
<tr><td>W65C02S</td><td>CPU 8 bits, 16 linhas de endereço, até 14 MHz</td></tr>
<tr><td>AT28C256 (EEPROM 32 KB) ou SST39SF010 (flash 128 KB)</td><td>ROM com o programa</td></tr>
<tr><td>62256 (SRAM 32 KB)</td><td>RAM</td></tr>
<tr><td>74HC00 / 74HC138</td><td>Descodificação de endereços</td></tr>
<tr><td>W65C22 (VIA)</td><td>Portas de E/S e timers — comandos, som simples</td></tr>
<tr><td>Oscilador 1–8 MHz</td><td>Relógio</td></tr>
<tr><td>Circuito de reset</td><td>RC + botão, ou supervisor DS1813</td></tr>
</table></div>
<h2>Descodificação de endereços</h2>
<div data-diagram="decode"></div>
<p>O truque: usar as linhas de endereço altas para escolher que chip responde.</p>
<div class="tbl-wrap"><table>
<tr><th>Zona</th><th>Endereços</th><th>Condição</th><th>Chip</th></tr>
<tr><td>RAM</td><td>$0000–$3FFF</td><td>A15=0, A14=0</td><td>62256</td></tr>
<tr><td>E/S</td><td>$6000–$7FFF</td><td>A15=0, A14=1, A13=1</td><td>W65C22, vídeo</td></tr>
<tr><td>ROM</td><td>$8000–$FFFF</td><td>A15=1</td><td>AT28C256</td></tr>
</table></div>
<p>A ROM fica simplesmente com <code>/CE = NOT A15</code> (uma porta NAND como inversor). O 6502 lê o vetor de reset em <b>$FFFC/$FFFD</b> — por isso a ROM tem de estar no topo da memória.</p>
<pre><code><span class="c">; Programa mínimo 6502: escreve um contador na porta B do VIA</span>
PORTB = <span class="n">$6000</span>
DDRB  = <span class="n">$6002</span>
    <span class="k">.org</span> <span class="n">$8000</span>
reset:
    <span class="k">LDA</span> #<span class="n">$FF</span>
    <span class="k">STA</span> DDRB        <span class="c">; porta B como saídas</span>
loop:
    <span class="k">INC</span> PORTB
    <span class="k">JMP</span> loop
    <span class="k">.org</span> <span class="n">$FFFC</span>
    <span class="k">.word</span> reset    <span class="c">; vetor de reset</span>
    <span class="k">.word</span> <span class="n">$0000</span></code></pre>
<h2>E o vídeo?</h2>
<p>Gerar vídeo é a parte mais difícil de uma consola retro. Opções:</p>
<ul>
<li><b>Chips clássicos</b>: TMS9918A (MSX/ColecoVision) — tiles e sprites, saída composite. Ainda se encontram usados.</li>
<li><b>Lógica discreta</b>: contadores 74HC161 geram VGA — muito educativo, muitos chips.</li>
<li><b>Coprocessador moderno</b>: um RP2040 ou FPGA a fazer de "PPU", ligado ao barramento do 6502 como se fosse um chip de vídeo. É a abordagem de vários projetos hobby atuais.</li>
</ul>
<h2>Experimenta um 6502</h2>
<p>A máquina abaixo usa o mesmo núcleo 6502 do firmware da PIXEL‑1 (151 instruções oficiais, modo decimal incluído). O ecrã tem 32×32 pixéis e vive na memória: escrever um byte em <code>$0200</code> acende o primeiro pixel. O código-fonte dos dois programas está em assembly, para leres e mudares no PC com o mini-assemblador do pacote de firmware. O núcleo foi verificado com o teste funcional de Klaus Dormann, um programa de teste que exercita todas as instruções e só termina em sucesso se tudo estiver certo.</p>
<div data-tool="m6502"></div>
<h2>Como eram as consolas reais</h2>
<div class="tbl-wrap"><table>
<tr><th>Consola</th><th>CPU</th><th>Vídeo</th><th>Cartucho</th></tr>
<tr><td>NES (1983/85)</td><td>Ricoh 2A03 (6502 sem modo decimal) 1,79 MHz</td><td>PPU 2C02, 256×240, 64 sprites</td><td>72 pinos, PRG‑ROM + CHR‑ROM separadas</td></tr>
<tr><td>Master System (1986)</td><td>Z80 3,58 MHz</td><td>VDP derivado do TMS9918</td><td>50 pinos, mapper Sega</td></tr>
<tr><td>Game Boy (1989)</td><td>Sharp SM83 (parecido com Z80) 4,19 MHz</td><td>160×144, 4 tons</td><td>32 pinos, MBC1/3/5</td></tr>
<tr><td>SNES (1990)</td><td>Ricoh 5A22 (65C816) até 3,58 MHz</td><td>PPU1+PPU2, modo 7</td><td>62 pinos (+ extensões), coprocessadores (Super FX)</td></tr>
</table></div>`,
  quiz: [
    { q: 'Onde o 6502 lê o endereço inicial do programa no reset?', o: ['$0000', '$8000', '$FFFC/$FFFD', '$6000'], a: 2, e: 'O vetor de reset fica nos endereços $FFFC (byte baixo) e $FFFD (byte alto).' },
    { q: 'Se a ROM ocupa $8000–$FFFF, que linha de endereço basta para a selecionar?', o: ['A0', 'A7', 'A15', 'A14'], a: 2, e: 'Todos esses endereços têm A15=1.' },
    { q: 'Qual é hoje uma forma prática de gerar vídeo para um 6502 caseiro?', o: ['Impossível', 'Um RP2040 ou FPGA a funcionar como chip de vídeo no barramento', 'Um LED', 'Uma EEPROM'], a: 1, e: 'Muitos projetos hobby usam microcontroladores modernos como "PPU".' }
  ]
});

M({
  id: 'debug', level: 4, title: 'Debug de nível pro', time: '35 min',
  summary: 'SWD, analisador lógico, osciloscópio e os 20 problemas mais comuns.',
  objectives: ['Depurar firmware com SWD e GDB', 'Usar o osciloscópio para ruído de alimentação', 'Diagnosticar falhas típicas de consolas'],
  body: `
<h2>SWD + GDB</h2>
<div data-diagram="swd"></div>
<p>O RP2040 expõe SWDIO e SWCLK. Com uma Raspberry Pi Debug Probe e o OpenOCD podes parar o programa, ver variáveis, pôr breakpoints e gravar firmware sem tocar em BOOTSEL. Põe sempre um conector de 3 pinos (SWCLK, GND, SWDIO) na tua placa.</p>
<pre><code>openocd -f interface/cmsis-dap.cfg -f target/rp2040.cfg -c <span class="s">"adapter speed 5000"</span>
arm-none-eabi-gdb build/pixel1.elf
(gdb) target extended-remote :3333
(gdb) load
(gdb) break gfx_swap
(gdb) continue</code></pre>
<h2>Tabela de diagnóstico</h2>
<div class="tbl-wrap"><table>
<tr><th>Sintoma</th><th>Causa provável</th><th>Verificar</th></tr>
<tr><td>Não aparece como RPI‑RP2</td><td>Cristal, USB D+/D− trocados, sem 3V3/1V1, QFN mal soldado</td><td>Tensões, oscilação no XOUT com osciloscópio, reflow do QFN</td></tr>
<tr><td>Reinicia quando o som toca alto</td><td>Queda de tensão (brownout) por pico do amplificador</td><td>Osciloscópio no 3V3; mais capacidade, pistas mais largas</td></tr>
<tr><td>Ecrã branco</td><td>Sem reset, pinout do módulo diferente, init errado</td><td>Sinais RST/DC/CS no analisador lógico</td></tr>
<tr><td>Cores trocadas</td><td>Ordem RGB/BGR ou endianness do RGB565</td><td>Registo MADCTL; trocar bytes</td></tr>
<tr><td>Imagem com "rasgos"</td><td>Escrever no buffer enquanto o DMA envia</td><td>Duplo buffer ou sincronizar com o pino TE do ecrã</td></tr>
<tr><td>Botões fantasma</td><td>Entradas sem pull‑up, ghosting na matriz</td><td>Pull‑ups, díodos</td></tr>
<tr><td>Cartucho lido às vezes</td><td>Contactos sujos/oxidados, slot de espessura errada, pistas longas com SPI rápido</td><td>Baixar velocidade SPI, limpar com IPA, rever a espessura</td></tr>
<tr><td>Zumbido no áudio</td><td>Ruído digital na massa/alimentação do amplificador</td><td>Ferrite + condensador, separar pistas</td></tr>
<tr><td>Não carrega com carregador USB‑C</td><td>Faltam as resistências de 5,1 kΩ em CC1/CC2</td><td>Esquema do conector</td></tr>
<tr><td>Bateria dura pouco</td><td>Retroiluminação a 100%, CPU sem sleep, divisor de tensão com valores baixos</td><td>Medir corrente por bloco</td></tr>
<tr><td>Fica quente</td><td>Curto parcial, LDO a dissipar demasiado, MOSFET mal ligado</td><td>Câmara térmica ou dedo (com cuidado), corrente na fonte</td></tr>
</table></div>
<div class="callout ok"><b class="t">Método</b><p>Muda uma coisa de cada vez. Escreve o que testaste. Compara com uma placa que funciona. Divide o problema ao meio (alimentação? relógio? firmware?) até isolares a causa.</p></div>`,
  quiz: [
    { q: 'A consola reinicia sempre que há uma explosão no jogo. Causa mais provável?', o: ['Bug gráfico', 'Brownout: pico de corrente do amplificador faz cair o 3V3', 'Cartucho mau', 'Botão preso'], a: 1, e: 'O amplificador puxa corrente em picos; a tensão cai e o MCU faz reset.' },
    { q: 'Que pinos precisas para depurar o RP2040 por SWD?', o: ['TX e RX', 'SWCLK, SWDIO e GND', 'D+ e D−', 'SDA e SCL'], a: 1, e: 'SWD só precisa de 2 sinais + massa.' },
    { q: 'As cores do ecrã aparecem trocadas (azul em vez de vermelho). O que verificas?', o: ['A bateria', 'A ordem RGB/BGR (MADCTL) e a ordem dos bytes do RGB565', 'O cristal', 'O som'], a: 1, e: 'É um problema de configuração do controlador ou de endianness.' }
  ]
});

M({
  id: 'produto', level: 4, title: 'Da placa ao produto', time: '35 min',
  summary: 'Caixa, botões de silicone, custos, certificação CE e produção em pequena série.',
  objectives: ['Desenhar a caixa em conjunto com a PCB', 'Calcular custos reais', 'Saber o que é preciso para vender na UE'],
  body: `
<h2>Caixa (enclosure)</h2>
<ul>
<li>Exporta a PCB em <b>STEP</b> do KiCad (com modelos 3D) e desenha a caixa à volta em FreeCAD, Fusion ou Onshape.</li>
<li>Impressão 3D (PLA/PETG) para protótipos: tolerância de 0,2–0,3 mm entre peças. Para produção: injeção de plástico (moldes de milhares de euros) ou resina/SLS em pequena série.</li>
<li>Botões: tampa de plástico + membrana de silicone (podes comprar membranas de comandos de substituição e desenhar a tua PCB à medida delas).</li>
<li>Fixação: parafusos M2/M2,5 com insertos térmicos de latão.</li>
<li>Janela do ecrã em acrílico de 1 mm com fita dupla face.</li>
</ul>
<h2>Custo real (BOM)</h2>
<p>O preço dos componentes é só parte do custo. Para uma série de 100 unidades, conta com: PCB + montagem, componentes, caixa, bateria, embalagem, testes, perdas (5–10%), envio, certificação e o teu tempo. Uma regra comum: preço de venda ≈ 3–4× o custo de fabrico para cobrir tudo.</p>
<h2>Vender na União Europeia</h2>
<div class="tbl-wrap"><table>
<tr><th>Requisito</th><th>O que significa</th></tr>
<tr><td>Marcação CE</td><td>Declaração de conformidade com as diretivas aplicáveis (EMC 2014/30/UE; RED 2014/53/UE se tiver rádio Wi‑Fi/Bluetooth)</td></tr>
<tr><td>RoHS</td><td>Sem chumbo e outras substâncias restritas — usa solda sem chumbo na produção</td></tr>
<tr><td>Baterias</td><td>Regulamento europeu das baterias (UE) 2023/1542 e regras de transporte UN38.3 para lítio</td></tr>
<tr><td>REEE (WEEE)</td><td>Registo como produtor de equipamentos elétricos para reciclagem</td></tr>
<tr><td>Segurança de brinquedos</td><td>Se for destinado a crianças, aplica-se a diretiva/regulamento de segurança de brinquedos</td></tr>
</table></div>
<div class="callout warn"><b class="t">Nota</b><p>Esta tabela é uma orientação geral; os requisitos legais mudam. Para vender, confirma com um laboratório de certificação ou consultor. Usar um módulo de rádio já certificado (ex.: ESP32 em módulo) simplifica muito a parte de rádio.</p></div>
<h2>Open source e comunidade</h2>
<p>Publicar o hardware (licença CERN‑OHL) e o firmware (MIT/GPL) atrai programadores de jogos — e uma consola vale pelos jogos. Documenta a API, dá um emulador para PC (o mesmo código C compilado com SDL) e organiza uma "game jam".</p>
<div class="callout ok"><b class="t">Parabéns</b><p>Chegaste ao fim do nível Pro. Agora vai ao <a href="#/projeto">Projeto final</a> e constrói a PIXEL‑1.</p></div>`,
  quiz: [
    { q: 'Que formato exportas do KiCad para desenhar a caixa em CAD?', o: ['Gerber', 'STEP', 'PDF', 'CSV'], a: 1, e: 'STEP é o formato 3D universal entre programas de CAD.' },
    { q: 'Uma consola com Bluetooth à venda na UE precisa de cumprir:', o: ['Só RoHS', 'A diretiva RED (equipamentos de rádio), além de outras', 'Nada', 'Só FCC'], a: 1, e: 'A RED aplica-se a qualquer equipamento com transmissor de rádio.' },
    { q: 'Qual é a melhor forma de simplificar a certificação de rádio?', o: ['Desenhar a antena do zero', 'Usar um módulo de rádio já certificado', 'Não declarar', 'Aumentar a potência'], a: 1, e: 'Módulos pré‑certificados reduzem muito os testes necessários.' }
  ]
});
