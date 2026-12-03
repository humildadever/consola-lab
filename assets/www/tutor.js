/* Volta — tutor da Consola Lab: personagem inventada que comenta o progresso e dá dicas */
(function () {
  const TIPS = {
    anatomia: ['Antes de decorares nomes, tenta ver a consola como quatro blocos: cérebro, memória, ecrã e energia. Tudo o resto liga‑se a estes.', 'Pega numa placa velha (ou numa foto de uma) e tenta apontar o processador, a memória e o regulador de tensão.'],
    eletricidade: ['Tensão, corrente e resistência: se só fixares uma fórmula, que seja V = I × R. Volta a ela sempre que um valor não bater certo.', 'Usa a calculadora de resistências nas Ferramentas e confirma o resultado à mão uma vez. Depois já confias nela.'],
    passivos: ['Um condensador de 100 nF junto a cada pino de alimentação de um chip não é enfeite: filtra o ruído que o chip cria.', 'Resistências e condensadores parecem simples, mas o encapsulamento (0603, 0805) importa quando fores soldar à mão.'],
    ativos: ['Transístores e MOSFETs funcionam como interruptores comandados. Pensa neles assim antes de ires para as curvas.', 'No MOSFET, confirma sempre a tensão máxima da porta (VGS) na ficha técnica antes de a ligares a um pino.'],
    ferramentas: ['Um multímetro com teste de continuidade poupa horas: aprende a usá‑lo antes de comprares um osciloscópio.', 'Boa luz e boa ventilação valem tanto como o ferro de soldar.'],
    soldar: ['Aquece o pad e o terminal ao mesmo tempo e só depois encosta a solda. Uma junta brilhante e côncava é boa; uma junta baça e redonda, repete.', 'Treina primeiro numa placa de sucata. Soldar bem é prática, não talento.'],
    logica: ['Portas lógicas são a base de tudo. Desenha a tabela de verdade antes de desenhares o circuito.', 'Um pino flutuante lê valores ao acaso. Usa sempre pull‑up ou pull‑down.'],
    mcu: ['Um microcontrolador é um computador pequeno num só chip: processador, memória e periféricos juntos.', 'Quando algo não arranca, verifica primeiro alimentação, relógio e reset, por esta ordem.'],
    protocolos: ['SPI é rápido e usa um pino de seleção por dispositivo. I2C usa só dois fios, mas precisa de pull‑ups.', 'Se o SPI não responde, confirma o modo (polaridade e fase do relógio) na ficha técnica do chip.'],
    comandos: ['Os botões fazem ressalto (bounce) ao carregar. Trata‑o por software ou com um pequeno condensador.', 'Lê todos os botões de uma vez em cada imagem do jogo, em vez de um de cada vez.'],
    video: ['O ecrã manda no orçamento de memória e de velocidade. Faz a conta: largura × altura × bits por pixel × imagens por segundo.', 'Confirma o controlador do módulo de ecrã (por exemplo ST7789V, V2 ou V3): a velocidade máxima do SPI muda de um para o outro.'],
    audio: ['Um amplificador pequeno de classe D chega para um altifalante de consola e gasta pouco. Pensa na bateria.', 'Para chiptune, ondas quadradas e um contador de fase chegam para começar.'],
    kicad: ['No KiCad, a ordem certa é esquema, regras elétricas (ERC), pegadas, depois PCB. Saltar passos custa caro mais tarde.', 'Corre o ERC muitas vezes, não só no fim.'],
    kicadpratica: ['Abre o projeto PIXEL‑1 nos Ficheiros e compara folha a folha com o que aprendeste. O esquema já passou no ERC, mas a PCB ainda precisa de ser posicionada e encaminhada por ti.', 'Antes de encaminhares pistas, posiciona primeiro os conectores e os botões onde a mão os vai querer.'],
    camadas: ['Numa placa de 4 camadas, um plano de massa contínuo por baixo dos sinais rápidos é o que mais ajuda.', 'Pergunta ao fabricante pelo stackup que ele usa antes de calcular impedâncias.'],
    layout: ['Condensadores de desacoplamento o mais perto possível do pino de alimentação. Cada milímetro conta.', 'Mantém os pares USB curtos, juntos e sem cortes no plano de massa por baixo.'],
    alimentacao: ['Desenha o caminho da energia de ponta a ponta: USB, carregador, bateria, regulador. Muitos erros nascem na junção entre eles.', 'Confirma a corrente de carga da bateria na ficha do carregador e na capacidade da bateria.'],
    fabrico: ['Antes de encomendares, abre os ficheiros Gerber num visualizador e confirma contorno, furos e serigrafia.', 'Encomenda poucas unidades da primeira versão. A primeira placa serve para aprender.'],
    cartuchos: ['Um cartucho é, no fundo, memória com um conector. Pensa no que tem de passar por ele: energia, relógio, dados e deteção.', 'A deteção de cartucho com um pull‑up e um pino ligado à massa é simples e eficaz.'],
    mappers: ['Bank switching serve para endereçar mais memória do que o processador consegue ver de uma vez. Desenha o mapa de endereços.', 'Começa por um mapper simples antes de ires para os complexos.'],
    firmware: ['Um ciclo de jogo estável a 60 imagens por segundo começa por medir quanto tempo cada passo demora.', 'Os testes no PC apanham muitos erros antes de chegares ao hardware. O firmware deste curso foi assim testado.'],
    emulador: ['O CHIP‑8 é o melhor primeiro emulador: poucas instruções, tudo bem documentado.', 'Testa cada instrução em separado com um programa pequeno antes de correres um jogo inteiro.'],
    retro: ['Estuda primeiro o mapa de memória do 6502 ou do Z80, só depois as instruções.', 'Procura ROMs de teste de processadores: dizem‑te exatamente que instrução falha.'],
    debug: ['Debug de hardware: mede, não adivinhes. Alimentação, depois relógio, depois sinais de dados.', 'Um analisador lógico barato resolve muito problema de SPI e I2C.'],
    produto: ['Uma placa a funcionar não é um produto: pensa em testes, caixa, certificações e documentação.', 'Escreve o guia de montagem enquanto montas a primeira unidade. Vais agradecer a ti próprio.']
  };
  const PAGES = {
    home: ['Escolhe um módulo e faz o questionário no fim: acertar tudo marca‑o como concluído.', 'Não precisas de seguir a ordem à letra, mas os níveis foram pensados para se apoiarem uns nos outros.', 'Guarda o teu progresso: o botão de progresso dá‑te uma ligação para retomares noutro dispositivo.'],
    ferramentas: ['Usa as calculadoras para confirmar contas que já fizeste à mão. Assim aprendes e não só copias.'],
    componentes: ['Cada ficha tem o encapsulamento e para que serve. Procura o componente enquanto lês o módulo.'],
    glossario: ['Sempre que uma palavra não te soar bem, procura‑a aqui.'],
    projeto: ['O PIXEL‑1 é um exemplo, não uma receita fechada. Muda o que quiseres e percebe porquê.'],
    ficheiros: ['O esquema KiCad foi verificado com o ERC do KiCad 9, mas nunca o abri na interface gráfica e a placa não está encaminhada. Revê tudo antes de fabricar.'],
    variantes: ['Cada variante troca facilidade por capacidade. Escolhe a que cabe no teu orçamento de tempo, não só de dinheiro.'],
    fontes: ['Aqui vês o que foi conferido em fichas técnicas e o que ainda não. Confirma sempre antes de comprar.'],
    certificado: ['Ao fim de todos os módulos, o certificado fica à tua espera.']
  };
  const MILESTONES = [
    [1, 'Primeiro módulo concluído. O mais difícil é começar, e já o fizeste.'],
    [6, 'Já fechaste o nível Iniciante. Tens a base para tudo o que vem a seguir.'],
    [12, 'Nível Intermédio concluído: quase metade do curso feita. Já sabes mais do que muita gente que monta consolas por tutorial.'],
    [18, 'Nível Avançado concluído. Estás pronto para pensar em PCB a sério.'],
    [24, 'Falta só um. Aproveita para rever o que ficou menos claro.'],
    [25, 'Terminaste o curso inteiro. Parabéns. O certificado está pronto, e a PCB do PIXEL‑1 está à tua espera.']
  ];
  const S = () => window.__cl;
  let route = { page: 'home', id: null }, lastCount = null, queue = [], open = false, idx = {};
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };

  const AV = `<svg viewBox="0 0 64 64" aria-hidden="true"><line x1="32" y1="6" x2="32" y2="14" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle class="tv-spark" cx="32" cy="5" r="3.6" fill="#e7c35a"/>
  <rect x="10" y="14" width="44" height="38" rx="9" fill="#183628" stroke="#d99a4e" stroke-width="3"/>
  <rect x="3" y="26" width="7" height="5" rx="2" fill="#d99a4e"/><rect x="3" y="36" width="7" height="5" rx="2" fill="#d99a4e"/><rect x="54" y="26" width="7" height="5" rx="2" fill="#d99a4e"/><rect x="54" y="36" width="7" height="5" rx="2" fill="#d99a4e"/>
  <g class="tv-eyes"><circle cx="23" cy="31" r="5.2" fill="#f3f1e6"/><circle cx="41" cy="31" r="5.2" fill="#f3f1e6"/><circle cx="24" cy="32" r="2.4" fill="#0b1a14"/><circle cx="42" cy="32" r="2.4" fill="#0b1a14"/></g>
  <path d="M24 42q8 6 16 0" stroke="#5fd39a" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="17" cy="19" r="1.8" fill="#d99a4e"/></svg>`;

  const fab = el('button', 'tutor-fab', AV + '<span class="tutor-dot" hidden></span>');
  fab.type = 'button'; fab.setAttribute('aria-label', 'Volta, o tutor: abrir dica'); fab.setAttribute('aria-expanded', 'false');
  const box = el('div', 'tutor-box'); box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Dica do Volta');
  box.innerHTML = `<div class="tutor-head"><span class="tutor-name">Volta</span><span class="tutor-role">o teu tutor</span><button type="button" class="tutor-x" aria-label="Fechar">×</button></div><p class="tutor-msg" aria-live="polite"></p><div class="tutor-act"><button type="button" class="btn tutor-next">Outra dica</button><a class="btn primary tutor-go" href="#/" hidden>Ir</a></div><button type="button" class="tutor-mute">Esconder o Volta</button>`;
  const msg = box.querySelector('.tutor-msg'), go = box.querySelector('.tutor-go'), dot = fab.querySelector('.tutor-dot');

  function pool() {
    if (route.page === 'm' && TIPS[route.id]) return TIPS[route.id];
    return PAGES[route.page] || PAGES.home;
  }
  function nextModule() { const s = S(); return s && s.mods.find(m => !s.done()[m.id]); }
  function show(text, link) {
    msg.textContent = text;
    if (link) { go.hidden = false; go.href = link.href; go.textContent = link.label; } else go.hidden = true;
  }
  function tipNow(advance) {
    const p = pool(), k = route.page + ':' + route.id;
    idx[k] = ((idx[k] ?? -1) + (advance ? 1 : 1)) % p.length;
    const s = S(), d = s ? s.done() : {};
    let link = null;
    if (route.page === 'm' && d[route.id]) {
      const n = nextModule();
      if (n && n.id !== route.id) { show('Este módulo está concluído. ' + p[idx[k]], { href: '#/m/' + n.id, label: 'Próximo: ' + n.title }); return; }
    }
    if (route.page === 'home') { const n = nextModule(); if (n) link = { href: '#/m/' + n.id, label: 'Continuar: ' + n.title }; }
    show(p[idx[k]], link);
  }
  function setOpen(v) {
    open = v; box.hidden = !v; fab.setAttribute('aria-expanded', String(v)); dot.hidden = true; fab.classList.toggle('talk', false);
    if (v && !msg.textContent) tipNow();
  }
  fab.addEventListener('click', () => { if (open) setOpen(false); else { if (queue.length) { const q = queue.shift(); show(q.text, q.link); } else if (!msg.textContent) tipNow(); setOpen(true); } });
  box.querySelector('.tutor-x').addEventListener('click', () => { setOpen(false); fab.focus(); });
  box.querySelector('.tutor-next').addEventListener('click', () => tipNow(true));
  go.addEventListener('click', () => setOpen(false));
  box.querySelector('.tutor-mute').addEventListener('click', () => { setOpen(false); fab.hidden = true; const b = el('button', 'tutor-back', 'Mostrar o Volta'); b.type = 'button'; b.addEventListener('click', () => { fab.hidden = false; b.remove(); }); document.body.appendChild(b); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && open) setOpen(false); });

  function milestone(n, total) {
    let m = null; MILESTONES.forEach(x => { if (n >= x[0] && lastCount < x[0] && x[0] <= total) m = x; });
    return m;
  }
  window.tutorUpdate = function (r) {
    if (r) route = r;
    const s = S(); if (!s) return;
    const n = s.mods.filter(m => s.done()[m.id]).length, total = s.mods.length;
    if (lastCount === null) { lastCount = n; if (n === 0 && !msg.textContent) { queue.push({ text: 'Olá, sou o Volta, o teu tutor. Vou dar‑te dicas ao longo do curso. Carrega em mim sempre que quiseres uma.', link: { href: '#/m/anatomia', label: 'Começar: Anatomia de uma consola' } }); } }
    else if (n > lastCount) {
      const m = milestone(n, total), nx = nextModule();
      queue.unshift({ text: m ? m[1] : `Mais um módulo concluído: ${n} de ${total}. Continua assim.`, link: nx ? { href: '#/m/' + nx.id, label: 'Próximo: ' + nx.title } : { href: '#/certificado', label: 'Ver certificado' } });
      lastCount = n;
    } else lastCount = n;
    msg.textContent = '';
    if (queue.length && !open) { dot.hidden = false; fab.classList.add('talk'); }
    if (open) { if (queue.length) { const q = queue.shift(); show(q.text, q.link); } else tipNow(); }
  };
  document.body.appendChild(box); document.body.appendChild(fab);
})();
