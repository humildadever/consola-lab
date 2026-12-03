(function () {
  const C = window.COURSE, MODS = C.modules;
  const $ = (s, r = document) => r.querySelector(s);
  const main = $('#main'), side = $('#sidebar');

  /* ---------- Armazenamento seguro ---------- */
  const mem = {};
  const store = { get(k, d) { try { const v = LS.getItem('cl_'+k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { LS.setItem('cl_'+k, JSON.stringify(v)); } catch (e) {} } };
  let done = store.get('cl_done', {});
  let quizzes = store.get('cl_quiz', {});
  window.__cl = { done: () => done, mods: MODS, store };
  const saveDone = () => { store.set('cl_done', done); updateProgress(); syncMedals(false); if (window.tutorUpdate) window.tutorUpdate(); };


  /* ---------- Medalhas ---------- */
  const MEDAL_COL = ['#c98a4b', '#b9c2c9', '#e7c35a', '#7fd4c1'];
  function medalSVG(i, big) {
    const c = i === 4 ? '#e7c35a' : MEDAL_COL[i];
    const g = i === 4 ? '<path d="M32 18l4.2 8.6 9.4 1.3-6.8 6.6 1.6 9.4L32 39.4l-8.4 4.5 1.6-9.4-6.8-6.6 9.4-1.3z" fill="#13261d"/>' : `<text x="32" y="40" text-anchor="middle" font-family="JetBrains Mono,monospace" font-weight="700" font-size="22" fill="#13261d">${i + 1}</text>`;
    return `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M20 2h8l4 14-8 3zM44 2h-8l-4 14 8 3z" fill="${i === 4 ? '#d99a4e' : '#2f5a49'}"/><circle cx="32" cy="38" r="22" fill="${c}"/><circle cx="32" cy="38" r="17" fill="none" stroke="#13261d" stroke-opacity=".35" stroke-width="2"/>${g}</svg>`;
  }
  const NAMES = ['Aprendiz de circuitos', 'Engenheiro de lógica', 'Designer de PCB', 'Mestre dos cartuchos'];
  function medals() {
    const out = C.levels.map((l, i) => { const ms = MODS.filter(m => m.level === l.id), d = ms.filter(m => done[m.id]).length; return { id: 'l' + l.id, i, name: NAMES[i] || l.name, desc: `Nível ${i + 1}: ${l.name}`, earned: d === ms.length && ms.length > 0, prog: `${d}/${ms.length}` }; });
    const n = MODS.filter(m => done[m.id]).length;
    out.push({ id: 'all', i: 4, name: 'Mestre da Consola', desc: 'Todos os módulos concluídos', earned: n === MODS.length, prog: `${n}/${MODS.length}` });
    return out;
  }
  let earnedSet = new Set(medals().filter(m => m.earned).map(m => m.id));
  function syncMedals(silent) {
    medals().forEach(m => { if (m.earned && !earnedSet.has(m.id)) { earnedSet.add(m.id); if (!silent) toastMedal(m); } else if (!m.earned) earnedSet.delete(m.id); });
  }
  function toastMedal(m) {
    const t = document.createElement('div'); t.className = 'toast-medal'; t.setAttribute('role', 'status');
    t.innerHTML = medalSVG(m.i) + `<span>Medalha conquistada: <b>${m.name}</b></span>`;
    document.body.appendChild(t); setTimeout(() => t.remove(), 4500);
  }
  function medalsHTML() {
    return `<div class="medals">${medals().map(m => `<div class="medal ${m.earned ? '' : 'locked'}">${medalSVG(m.i)}<b>${m.name}</b><small>${m.earned ? m.desc : m.desc + ' · ' + m.prog}</small></div>`).join('')}</div>`;
  }
  function pageCert() {
    const all = MODS.every(m => done[m.id]), n = MODS.filter(m => done[m.id]).length;
    main.innerHTML = `<h1>Certificado</h1>
    ${all ? `<p class="no-print">Parabéns, concluíste todos os módulos. Escreve o teu nome e imprime ou guarda em PDF.</p>
    <p class="no-print"><label>O teu nome <input id="certName" type="text" maxlength="40" placeholder="Nome" style="min-height:40px;border-radius:8px;border:1px solid var(--line2);background:var(--surface);color:var(--text);padding:0 10px;font:inherit"></label> <button class="btn primary" id="certPrint">Imprimir / guardar PDF</button></p>
    <div class="cert">${medalSVG(4)}<div class="eyebrow">Consola Lab</div><h2>Certificado de conclusão</h2><p>Certifica-se que</p><div class="who" id="certWho">O teu nome</div><p>concluiu os ${MODS.length} módulos do curso de construção de consolas de videojogos, da eletrónica básica ao firmware e aos cartuchos.</p><p class="mono" style="color:var(--muted)">${new Date().toLocaleDateString('pt-PT')}</p></div>`
    : `<p>O certificado desbloqueia quando concluíres os ${MODS.length} módulos. Tens ${n}.</p>${medalsHTML()}<p><a class="btn primary" href="#/">Continuar o curso</a></p>`}
    ${footer}`;
    if (all) { $('#certName').addEventListener('input', e => { $('#certWho').textContent = e.target.value.trim() || 'O teu nome'; }); $('#certPrint').addEventListener('click', () => { try { window.print(); } catch (e) {} }); }
  }

  /* ---------- Tema ---------- */
  const root = document.documentElement;
  let theme = store.get('cl_theme', null) || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  root.setAttribute('data-theme', theme);
  $('#themeBtn').addEventListener('click', () => { theme = theme === 'dark' ? 'light' : 'dark'; root.setAttribute('data-theme', theme); store.set('cl_theme', theme); });

  /* ---------- Menu móvel ---------- */
  const menuBtn = $('#menuBtn'), scrim = $('#scrim');
  const setTopH = () => { const t = $('.topbar'); if (t) root.style.setProperty('--topbar-h', t.offsetHeight + 'px'); };
  setTopH(); window.addEventListener('resize', setTopH);
  const isOpen = () => side.classList.contains('open');
  function openMenu() {
    setTopH(); side.classList.add('open'); scrim.classList.add('show');
    menuBtn.setAttribute('aria-expanded', 'true'); menuBtn.setAttribute('aria-label', 'Fechar menu');
    document.body.classList.add('lock');
    const sa = side.querySelector('.side-link.active'); if (sa && sa.scrollIntoView) sa.scrollIntoView({ block: 'center' });
  }
  function closeMenu() {
    side.classList.remove('open'); scrim.classList.remove('show');
    menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.setAttribute('aria-label', 'Abrir menu dos módulos');
    document.body.classList.remove('lock');
  }
  menuBtn.addEventListener('click', () => isOpen() ? closeMenu() : openMenu());
  scrim.addEventListener('click', closeMenu);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) closeMenu(); });
  matchMedia('(min-width: 901px)').addEventListener('change', e => { if (e.matches) closeMenu(); });

  /* ---------- Progresso ---------- */
  function updateProgress() {
    const n = MODS.filter(m => done[m.id]).length, p = Math.round(n / MODS.length * 100);
    $('#progressText').textContent = p + '%';
    $('#progressBar').style.width = p + '%';
    $('#progressPill').title = `${n} de ${MODS.length} módulos concluídos`;
  }

  /* ---------- Guardar / carregar progresso (código) ---------- */
  const enc = o => 'CL1-' + btoa(unescape(encodeURIComponent(JSON.stringify(o))));
  const dec = c => JSON.parse(decodeURIComponent(escape(atob(c.trim().replace(/^CL1-/, '')))));
  function openSave() {
    if ($('#saveDlg')) return;
    const code = enc({ d: done, q: quizzes, t: theme });
    const d = document.createElement('div');
    d.id = 'saveDlg'; d.className = 'dlg-back';
    d.innerHTML = `<div class="dlg" role="dialog" aria-modal="true" aria-labelledby="dlgT">
      <div class="dlg-h"><b id="dlgT">Guardar o teu progresso</b><button class="drawer-close" type="button" data-x aria-label="Fechar"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
      <p class="dlg-p">Esta versão não guarda dados no navegador. Copia o código abaixo e guarda-o (nas notas, por exemplo). Quando voltares, cola-o aqui e carrega.</p>
      <textarea id="saveCode" readonly rows="3" spellcheck="false"></textarea>
      <div class="dlg-row"><button class="btn" type="button" id="saveCopy">Copiar código</button><button class="btn" type="button" id="saveLink">Copiar ligação</button></div>
      <p class="dlg-p">A ligação reabre o curso com o progresso já carregado. Guarda-a nos favoritos ou nas notas.</p>
      <p class="dlg-p"><b>Carregar progresso</b></p>
      <textarea id="loadCode" rows="3" placeholder="Cola aqui o código CL1-…" spellcheck="false"></textarea>
      <div class="dlg-row"><button class="btn" type="button" id="loadBtn">Carregar</button><span id="loadMsg" class="dlg-p" role="status"></span></div></div>`;
    document.body.appendChild(d);
    $('#saveCode').value = code;
    const close = () => { d.remove(); document.removeEventListener('keydown', esc); };
    const esc = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', esc);
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-x]')) close(); });
    $('#saveCopy').addEventListener('click', () => {
      const ta = $('#saveCode'); ta.select();
      try { navigator.clipboard.writeText(ta.value).then(() => { $('#saveCopy').textContent = 'Copiado'; }, () => { $('#saveCopy').textContent = 'Seleciona e copia'; }); } catch (e) { $('#saveCopy').textContent = 'Seleciona e copia'; }
    });
    $('#saveLink').addEventListener('click', () => {
      const url = location.origin + location.pathname + '?p=' + encodeURIComponent(code);
      const b = $('#saveLink');
      try { navigator.clipboard.writeText(url).then(() => { b.textContent = 'Ligação copiada'; }, () => { $('#saveCode').value = url; $('#saveCode').select(); b.textContent = 'Copia a ligação acima'; }); } catch (e) { $('#saveCode').value = url; $('#saveCode').select(); b.textContent = 'Copia a ligação acima'; }
    });
    $('#loadBtn').addEventListener('click', () => {
      const msg = $('#loadMsg');
      try {
        const o = dec($('#loadCode').value);
        if (!o || typeof o.d !== 'object') throw 0;
        done = o.d || {}; quizzes = o.q || {}; earnedSet = new Set(medals().filter(m => m.earned).map(m => m.id));
        store.set('cl_done', done); store.set('cl_quiz', quizzes);
        if (o.t === 'light' || o.t === 'dark') { theme = o.t; root.setAttribute('data-theme', theme); store.set('cl_theme', theme); }
        updateProgress(); route();
        msg.textContent = 'Progresso carregado.';
      } catch (e) { msg.textContent = 'Código inválido.'; }
    });
    $('#saveCode').focus();
  }
  const pill = $('#progressPill');
  pill.setAttribute('role', 'button'); pill.setAttribute('tabindex', '0'); pill.setAttribute('aria-label', 'Guardar ou carregar progresso');
  pill.addEventListener('click', openSave);
  pill.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openSave(); } });
  side.addEventListener('click', e => { if (e.target.closest('[data-save]')) { closeMenu(); openSave(); } });

  /* ---------- Sidebar ---------- */
  function renderSidebar(active) {
    let i = 0;
    const nd = MODS.filter(m => done[m.id]).length, pc = Math.round(nd / MODS.length * 100);
    side.innerHTML = `<div class="drawer-head"><b>Módulos</b><button class="drawer-close" type="button" aria-label="Fechar menu"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>` +
      `<div class="side-progress">${nd} de ${MODS.length} módulos concluídos · ${pc}%<span class="bar"><span style="width:${pc}%"></span></span><button class="btn side-save" type="button" data-save>Guardar / carregar progresso</button></div>` +
      `<nav class="side-topnav" aria-label="Secções"><a href="#/">Curso</a><a href="#/ferramentas">Ferramentas</a><a href="#/componentes">Componentes</a><a href="#/glossario">Glossário</a><a href="#/projeto">Projeto final</a></nav>` +
      C.levels.map(l => {
        const ms = MODS.filter(m => m.level === l.id);
        const d = ms.filter(m => done[m.id]).length;
        return `<div class="side-level"><h3><span><span class="lv">${l.tag}</span> · ${l.name}</span><span>${d}/${ms.length}</span></h3>` +
          ms.map(m => { i++; return `<a class="side-link ${done[m.id] ? 'done' : ''} ${active === m.id ? 'active' : ''}" href="#/m/${m.id}"><span class="pad"></span><span><span class="num">${String(i).padStart(2, '0')}</span>${m.title}</span></a>`; }).join('') + '</div>';
      }).join('') +
      `<div class="side-level"><h3><span><span class="lv">EXTRA</span></span></h3>
        <a class="side-link ${active === 'projeto' ? 'active' : ''}" href="#/projeto"><span class="pad" style="border-color:var(--copper)"></span><span>Projeto final: PIXEL‑1</span></a>
        <a class="side-link ${active === 'ferramentas' ? 'active' : ''}" href="#/ferramentas"><span class="pad"></span><span>Ferramentas e simuladores</span></a>
        <a class="side-link ${active === 'componentes' ? 'active' : ''}" href="#/componentes"><span class="pad"></span><span>Biblioteca de componentes</span></a>
        <a class="side-link ${active === 'ficheiros' ? 'active' : ''}" href="#/ficheiros"><span class="pad"></span><span>Ficheiros prontos</span></a>
        <a class="side-link ${active === 'variantes' ? 'active' : ''}" href="#/variantes"><span class="pad"></span><span>Variantes do projeto</span></a>
        <a class="side-link ${active === 'fontes' ? 'active' : ''}" href="#/fontes"><span class="pad"></span><span>Fontes e verificação</span></a>
        <a class="side-link ${active === 'glossario' ? 'active' : ''}" href="#/glossario"><span class="pad"></span><span>Glossário</span></a>
      </div>`;
  }
  side.addEventListener('click', e => { if (e.target.closest('a') || e.target.closest('.drawer-close')) closeMenu(); });

  /* ---------- Páginas ---------- */
  const footer = `<footer class="foot">Consola Lab — curso de eletrónica e construção de consolas. Valores e referências de componentes são orientativos: confirma sempre na ficha técnica (datasheet) do fabricante.</footer>`;

  function heroBoard() {
    // Ilustração SVG de uma PCB de consola
    const traces = [];
    for (let i = 0; i < 8; i++) traces.push(`<path d="M${40 + i * 10} 30 V${70 + i * 4} H${150 - i * 2}" class="svg-cu" style="stroke-width:1.6;opacity:.85"/>`);
    for (let i = 0; i < 6; i++) traces.push(`<path d="M290 ${120 + i * 9} H${330 + i * 6} V${250}" class="svg-cu" style="stroke-width:1.6;opacity:.85"/>`);
    return `<svg viewBox="0 0 420 300" width="100%" role="img" aria-label="Ilustração de uma placa de consola portátil">
      <defs><pattern id="g" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" stroke="#174a32" stroke-width=".6"/></pattern></defs>
      <rect width="420" height="300" fill="#0c2a1c"/><rect width="420" height="300" fill="url(#g)"/>
      <rect x="18" y="18" width="384" height="264" rx="28" fill="#13442d" stroke="#2c6a4a" stroke-width="2"/>
      ${traces.join('')}
      <rect x="140" y="40" width="140" height="104" rx="4" fill="#0a0f0d" stroke="#2c6a4a"/>
      <rect x="148" y="48" width="124" height="88" fill="#1f3d6e"/>
      ${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${156 + i * 18}" y="${100 - (i % 3) * 14}" width="12" height="12" fill="${['#e7c35a', '#f07a6a', '#5fd39a', '#7cc4f0', '#e7c35a', '#f0b46a'][i]}"/>`).join('')}
      <text x="210" y="160" text-anchor="middle" font-family="JetBrains Mono" font-size="9" fill="#e8f0ea" opacity=".8">LCD1 · ST7789</text>
      <g fill="#0b1a14" stroke="#d99a4e" stroke-width="2"><rect x="56" y="180" width="22" height="60" rx="3"/><rect x="37" y="199" width="60" height="22" rx="3"/></g>
      <circle cx="330" cy="200" r="15" fill="#0b1a14" stroke="#d99a4e" stroke-width="2"/><circle cx="364" cy="180" r="15" fill="#0b1a14" stroke="#d99a4e" stroke-width="2"/>
      <text x="330" y="204" text-anchor="middle" font-family="JetBrains Mono" font-size="10" fill="#e8f0ea">B</text><text x="364" y="184" text-anchor="middle" font-family="JetBrains Mono" font-size="10" fill="#e8f0ea">A</text>
      <rect x="180" y="178" width="60" height="60" rx="3" fill="#1a1a1a"/><circle cx="187" cy="185" r="2" fill="#e8f0ea"/>
      <text x="210" y="212" text-anchor="middle" font-family="JetBrains Mono" font-size="9" fill="#bbb">RP2040</text>
      ${Array.from({ length: 10 }, (_, i) => `<rect x="${183 + i * 5.5}" y="173" width="2.5" height="5" fill="#c9cfcc"/><rect x="${183 + i * 5.5}" y="238" width="2.5" height="5" fill="#c9cfcc"/>`).join('')}
      <rect x="250" y="184" width="26" height="18" rx="1" fill="#1a1a1a"/><text x="263" y="196" text-anchor="middle" font-family="JetBrains Mono" font-size="6" fill="#bbb">W25Q</text>
      <rect x="150" y="254" width="120" height="28" fill="#13442d"/>${Array.from({ length: 12 }, (_, i) => `<rect x="${154 + i * 9.6}" y="262" width="6" height="20" fill="#e7c35a"/>`).join('')}
      <text x="210" y="252" text-anchor="middle" font-family="JetBrains Mono" font-size="8" fill="#e8f0ea" opacity=".75">J3 · CARTUCHO</text>
      ${[[110, 170], [118, 170], [126, 170], [290, 168], [298, 168], [150, 250], [272, 250]].map(([x, y]) => `<rect x="${x}" y="${y}" width="5" height="3" fill="#b39a6a"/>`).join('')}
      <circle cx="40" cy="40" r="6" fill="none" stroke="#e7c35a" stroke-width="3"/><circle cx="380" cy="40" r="6" fill="none" stroke="#e7c35a" stroke-width="3"/>
      <circle cx="40" cy="260" r="6" fill="none" stroke="#e7c35a" stroke-width="3"/><circle cx="380" cy="260" r="6" fill="none" stroke="#e7c35a" stroke-width="3"/>
      <text x="380" y="276" text-anchor="end" font-family="JetBrains Mono" font-size="8" fill="#e8f0ea" opacity=".7">PIXEL-1 rev A</text>
    </svg>`;
  }

  function pageHome() {
    const n = MODS.filter(m => done[m.id]).length;
    const next = MODS.find(m => !done[m.id]) || MODS[0];
    const totalMin = MODS.reduce((s, m) => s + parseInt(m.time), 0);
    let idx = 0;
    main.innerHTML = `
    <section class="hero">
      <div>
        <div class="eyebrow">Curso completo · de iniciante a pro</div>
        <h1 style="margin-top:10px">Constrói a tua própria <span>consola de videojogos</span></h1>
        <p class="lead">Eletrónica, componentes, PCB, comandos, cartuchos, vídeo, áudio e firmware. ${MODS.length} módulos práticos com simuladores e calculadoras, até desenhares a PIXEL‑1 — uma consola portátil com cartuchos removíveis.</p>
        <div class="cta-row"><a class="btn primary" href="#/m/${next.id}">${n ? 'Continuar' : 'Começar'}: ${next.title} →</a><a class="btn" href="#/projeto">Ver o projeto final</a></div>
        <div class="stats"><div><b>${MODS.length}</b>módulos</div><div><b>${Object.keys(window.TOOLS).length}</b>ferramentas</div><div><b>${window.COMPONENTS.length}</b>componentes</div><div><b>~${Math.round(totalMin / 60)} h</b>de estudo</div></div>
      </div>
      <div class="hero-board">${heroBoard()}</div>
    </section>
    <div class="levels">${C.levels.map(l => { const ms = MODS.filter(m => m.level === l.id), d = ms.filter(m => done[m.id]).length; return `<a class="level-card" href="#/m/${ms[0].id}"><span class="lv">${l.tag}</span><b>${l.name}</b><small>${l.desc}</small><span class="mono" style="font-size:.75rem;color:var(--muted)">${d}/${ms.length} módulos</span><span class="meter"><span style="width:${d / ms.length * 100}%"></span></span></a>`; }).join('')}</div>
    <h2>Medalhas</h2>${medalsHTML()}<p><a class="btn" href="#/certificado">Certificado de conclusão</a></p>
    ${C.levels.map(l => `<h2>${l.tag.replace('NÍVEL', 'Nível')} — ${l.name}</h2><div class="module-list">${MODS.filter(m => m.level === l.id).map(m => { idx++; return `<a class="module-item ${done[m.id] ? 'done' : ''}" href="#/m/${m.id}"><span class="n">${String(idx).padStart(2, '0')}</span><span><b>${m.title}</b><small>${m.summary}</small></span></a>`; }).join('')}</div>`).join('')}
    ${footer}`;
  }

  function hl(code) { return code; }

  function pageModule(id) {
    const i = MODS.findIndex(m => m.id === id);
    if (i < 0) return pageNotFound();
    const m = MODS[i], lvl = C.levels.find(l => l.id === m.level), prev = MODS[i - 1], next = MODS[i + 1];
    main.innerHTML = `
    <article class="lesson">
      <header class="lesson-head">
        <div class="eyebrow">${lvl.tag} · ${lvl.name} · Módulo ${String(i + 1).padStart(2, '0')}</div>
        <h1 style="margin-top:8px;font-size:var(--text-xl)">${m.title}</h1>
        <p class="lead" style="margin-top:10px">${m.summary}</p>
        <div class="meta"><span>⏱ ${m.time}</span><span>${m.quiz.length} perguntas</span>${done[m.id] ? '<span style="color:var(--gold);border-color:var(--gold)">✓ Concluído</span>' : ''}</div>
      </header>
      <div class="objectives"><b>Vais aprender</b><ul>${m.objectives.map(o => `<li>${o}</li>`).join('')}</ul></div>
      ${m.body}
      <section class="quiz" aria-labelledby="qz"><h2 id="qz">Teste rápido</h2><div data-quiz></div><div class="score" data-score></div></section>
      <div class="done-row"><button class="btn ${done[m.id] ? '' : 'primary'}" data-done>${done[m.id] ? '✓ Módulo concluído (desmarcar)' : 'Marcar módulo como concluído'}</button></div>
      <nav class="lesson-nav" aria-label="Navegação entre módulos">
        ${prev ? `<a href="#/m/${prev.id}"><small>← Anterior</small>${prev.title}</a>` : '<span></span>'}
        ${next ? `<a class="next" href="#/m/${next.id}"><small>Seguinte →</small>${next.title}</a>` : `<a class="next" href="#/projeto"><small>Seguinte →</small>Projeto final: PIXEL‑1</a>`}
      </nav>
    </article>${footer}`;
    renderQuiz(m);
    $('[data-done]', main).addEventListener('click', () => { done[m.id] = !done[m.id]; if (!done[m.id]) delete done[m.id]; saveDone(); pageModule(id); renderSidebar(id); });
  }

  function renderQuiz(m) {
    const box = $('[data-quiz]', main), sc = $('[data-score]', main);
    const ans = quizzes[m.id] || {};
    box.innerHTML = m.quiz.map((q, qi) => `<div class="q" data-q="${qi}"><p>${qi + 1}. ${q.q}</p>${q.o.map((o, oi) => `<button class="opt" data-o="${oi}">${o}</button>`).join('')}<div class="explain">${q.e}</div></div>`).join('');
    const paint = () => {
      let right = 0, answered = 0;
      m.quiz.forEach((q, qi) => {
        const el = box.querySelector(`[data-q="${qi}"]`), a = ans[qi];
        if (a === undefined) return;
        answered++; if (a === q.a) right++;
        el.querySelectorAll('.opt').forEach((b, oi) => { b.disabled = true; if (oi === q.a) b.classList.add('right'); else if (oi === a) b.classList.add('wrong'); });
        el.querySelector('.explain').classList.add('show');
      });
      sc.innerHTML = answered ? `Resultado: ${right}/${m.quiz.length} ${answered === m.quiz.length ? (right === m.quiz.length ? '— perfeito.' : '') + ' <button class="btn sm" data-reset style="margin-left:8px">Repetir</button>' : ''}` : '';
      if (answered === m.quiz.length && right === m.quiz.length && !done[m.id]) { done[m.id] = true; saveDone(); renderSidebar(m.id); const d = $('[data-done]', main); if (d) { d.textContent = '✓ Módulo concluído (desmarcar)'; d.classList.remove('primary'); } }
    };
    box.addEventListener('click', e => {
      const b = e.target.closest('.opt'); if (!b || b.disabled) return;
      const qi = +b.closest('[data-q]').dataset.q; ans[qi] = +b.dataset.o; quizzes[m.id] = ans; store.set('cl_quiz', quizzes); paint();
    });
    sc.addEventListener('click', e => { if (e.target.closest('[data-reset]')) { delete quizzes[m.id]; store.set('cl_quiz', quizzes); renderQuiz(m); } });
    paint();
  }

  function pageTools() {
    const T = window.TOOLS;
    main.innerHTML = `<div class="eyebrow">Bancada virtual</div><h1 style="margin-top:8px;font-size:var(--text-xl)">Ferramentas e simuladores</h1>
    <p class="lead" style="margin-top:10px">Calculadoras e simuladores que vais usar durante todo o projeto. Também aparecem dentro dos módulos.</p>
    <div class="tool-grid">${Object.entries(T).map(([k, t]) => `<a class="tool-card" href="#/ferramentas/${k}"><span class="tag">${t.tag}</span><b>${t.title}</b><small>${t.desc}</small></a>`).join('')}</div>${footer}`;
  }
  function pageTool(k) {
    const t = window.TOOLS[k]; if (!t) return pageNotFound();
    main.innerHTML = `<a href="#/ferramentas" class="mono" style="font-size:.8rem">← Todas as ferramentas</a><div class="eyebrow" style="margin-top:16px">${t.tag}</div><h1 style="margin-top:6px;font-size:var(--text-xl)">${t.title}</h1><p class="lead" style="margin-top:8px">${t.desc}</p><div data-tool="${k}"></div>${footer}`;
  }

  function pageComponents() {
    const cats = ['Todos', ...new Set(window.COMPONENTS.map(c => c.cat))];
    let cat = 'Todos', q = window.__q || ''; window.__q = '';
    main.innerHTML = `<div class="eyebrow">Referência</div><h1 style="margin-top:8px;font-size:var(--text-xl)">Biblioteca de componentes</h1>
    <p class="lead" style="margin-top:10px">Os componentes que vais encontrar numa consola: para que servem, encapsulamento, valores típicos e onde os usar.</p>
    <div class="search"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="search" placeholder="Procurar: MOSFET, flash, ecrã, USB…" aria-label="Procurar componentes" data-s></div>
    <div class="chips" data-c>${cats.map(c => `<button class="chip ${c === cat ? 'on' : ''}" data-cat="${c}">${c}</button>`).join('')}</div>
    <div class="comp-grid" data-g></div>${footer}`;
    const draw = () => {
      const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const list = window.COMPONENTS.filter(c => (cat === 'Todos' || c.cat === cat) && (!q || norm([c.n, c.d, c.use, c.v, c.pkg, c.cat].join(' ')).includes(norm(q))));
      $('[data-g]', main).innerHTML = list.length ? list.map(c => `<article class="comp"><header><span class="ico">${window.compIcon(c.ico)}</span><div><div class="cat">${c.cat}</div><b>${c.n}</b></div></header><p>${c.d}</p><dl><dt>Encaps.</dt><dd>${c.pkg}</dd><dt>Valores</dt><dd>${c.v}</dd><dt>Na consola</dt><dd>${c.use}</dd></dl></article>`).join('') : `<div class="empty">Nenhum componente encontrado para "${q.replace(/</g, '&lt;')}". Experimenta outra palavra.</div>`;
      main.querySelectorAll('[data-cat]').forEach(b => b.classList.toggle('on', b.dataset.cat === cat));
    };
    $('[data-s]', main).value = q;
    $('[data-s]', main).addEventListener('input', e => { q = e.target.value.trim(); draw(); });
    $('[data-c]', main).addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (b) { cat = b.dataset.cat; draw(); } });
    draw();
  }

  const norm = x => String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u2010-\u2015]/g, '-');
  function pageGlossary() {
    let q = window.__q || ''; window.__q = '';
    const G = window.GLOSSARY, byId = Object.fromEntries(MODS.map(m => [m.id, m]));
    main.innerHTML = `<div class="eyebrow">Referência</div><h1 style="margin-top:8px;font-size:var(--text-xl)">Glossário</h1>
    <p class="lead" style="margin-top:10px">${G.length} termos de eletrónica, PCB e consolas, com ligação ao módulo onde são explicados.</p>
    <div class="search"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="search" placeholder="Procurar: SPI, via, framebuffer…" aria-label="Procurar no glossário" data-s></div>
    <div class="gloss" data-g></div>${footer}`;
    const draw = () => {
      const nq = norm(q);
      const list = G.filter(g => !nq || norm(g.t + ' ' + g.d).includes(nq));
      let last = '';
      $('[data-g]', main).innerHTML = list.length ? list.map(g => {
        const L = norm(g.t)[0].toUpperCase(); const head = L !== last ? `<div class="gloss-l">${L}</div>` : ''; last = L;
        const m = byId[g.m];
        return `${head}<article class="gloss-i"><b>${g.t}</b><p>${g.d}</p>${m ? `<a href="#/m/${m.id}" class="mono">→ ${m.title}</a>` : ''}</article>`;
      }).join('') : '<p class="lead">Nada encontrado. Experimenta outra palavra.</p>';
    };
    $('[data-s]', main).value = q;
    $('[data-s]', main).addEventListener('input', e => { q = e.target.value.trim(); draw(); });
    draw();
  }

  /* ---------- Pesquisa global ---------- */
  let sIndex = null;
  const plain = h => h.replace(/<pre[\s\S]*?<\/pre>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
  function buildIndex() {
    const ix = [];
    MODS.forEach((m, i) => ix.push({ k: 'Módulo', t: m.title, s: m.summary || '', body: plain((m.body || '') + ' ' + (m.objectives || []).join(' ')), href: '/m/' + m.id }));
    Object.entries(window.TOOLS).forEach(([id, t]) => ix.push({ k: 'Ferramenta', t: t.title, s: t.desc, body: t.tag, href: '/ferramentas/' + id }));
    window.COMPONENTS.forEach(c => ix.push({ k: 'Componente', t: c.n, s: c.d, body: [c.use, c.v, c.pkg, c.cat].join(' '), q: c.n, href: '/componentes' }));
    window.GLOSSARY.forEach(g => ix.push({ k: 'Glossário', t: g.t, s: g.d, body: '', q: g.t, href: '/glossario' }));
    ix.push({ k: 'Página', t: 'Ficheiros prontos: KiCad e firmware', s: 'Descarrega o projeto KiCad, a lista de materiais e o firmware base.', body: 'download zip kicad firmware bom pinout cartucho', href: '/ficheiros' });
    ix.push({ k: 'Página', t: 'Fontes e verificação', s: 'Fichas técnicas conferidas e o que ainda não foi verificado.', body: 'datasheet ficha tecnica fonte verificacao', href: '/fontes' });
    ix.push({ k: 'Página', t: 'Variantes do projeto', s: 'ESP32-S3, STM32 e ecrã maior: comparação e calculadora.', body: 'esp32 stm32 ecra maior psram', href: '/variantes' });
    ix.forEach(e => { e.nt = norm(e.t); e.ns = norm(e.s); e.nb = norm(e.body); });
    return ix;
  }
  function searchAll(q) {
    const toks = norm(q).split(/\s+/).filter(Boolean); if (!toks.length) return [];
    if (!sIndex) sIndex = buildIndex();
    const out = [];
    sIndex.forEach(e => {
      let sc = 0;
      for (const t of toks) {
        let p = 0;
        if (e.nt.includes(t)) p += e.nt.startsWith(t) ? 14 : 10;
        if (e.ns.includes(t)) p += 4;
        if (e.nb.includes(t)) p += 1;
        if (!p) return;
        sc += p;
      }
      if (e.k === 'Glossário' || e.k === 'Componente') sc += 1;
      out.push({ e, sc });
    });
    return out.sort((a, b) => b.sc - a.sc).slice(0, 30);
  }
  function snippet(e, toks) {
    const src = e.s + (e.body ? ' … ' + e.body : '');
    const n = norm(src); let at = -1;
    for (const t of toks) { at = n.indexOf(t); if (at >= 0) break; }
    if (at < 0 || at < 120) return src.slice(0, 140);
    return '…' + src.slice(Math.max(0, at - 50), at + 90);
  }
  const esc = x => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function openSearch() {
    if ($('#searchDlg')) return;
    closeMenu();
    const d = document.createElement('div'); d.id = 'searchDlg'; d.className = 'dlg-back top';
    d.innerHTML = `<div class="dlg sdlg" role="dialog" aria-modal="true" aria-label="Pesquisa">
      <div class="search" style="margin:0"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="sq" type="search" placeholder="Pesquisar módulos, componentes, termos…" autocomplete="off" aria-label="Pesquisar"></div>
      <div class="sres" id="sres" role="listbox"><p class="dlg-p">Escreve para pesquisar nos ${MODS.length} módulos, ferramentas, componentes e glossário. Atalho: Ctrl+K ou /.</p></div>
      <div class="dlg-row" style="justify-content:flex-end;margin:8px 0 0"><button class="btn" type="button" data-x>Fechar</button></div></div>`;
    document.body.appendChild(d);
    document.body.classList.add('lock');
    let res = [], cur = 0;
    const close = () => { d.remove(); document.body.classList.remove('lock'); document.removeEventListener('keydown', kd, true); };
    const go2 = r => { close(); window.__q = r.e.q || ''; go(r.e.href); };
    const paint = () => {
      const q = $('#sq').value.trim(); const toks = norm(q).split(/\s+/).filter(Boolean);
      res = searchAll(q); cur = 0;
      $('#sres').innerHTML = !q ? '<p class="dlg-p">Escreve para pesquisar.</p>' : !res.length ? '<p class="dlg-p">Sem resultados. Experimenta outra palavra.</p>' :
        res.map((r, i) => `<button type="button" class="sr ${i === 0 ? 'cur' : ''}" role="option" data-i="${i}"><span class="sk">${r.e.k}</span><b>${esc(r.e.t)}</b><small>${esc(snippet(r.e, toks))}</small></button>`).join('');
    };
    const mark = () => { d.querySelectorAll('.sr').forEach((b, i) => b.classList.toggle('cur', i === cur)); const c = d.querySelector('.sr.cur'); if (c && c.scrollIntoView) c.scrollIntoView({ block: 'nearest' }); };
    const kd = e => {
      if (e.key === 'Escape') { e.stopPropagation(); close(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); if (cur < res.length - 1) { cur++; mark(); } }
      else if (e.key === 'ArrowUp') { e.preventDefault(); if (cur > 0) { cur--; mark(); } }
      else if (e.key === 'Enter' && res[cur] && document.activeElement && document.activeElement.id === 'sq') { e.preventDefault(); go2(res[cur]); }
    };
    document.addEventListener('keydown', kd, true);
    $('#sq').addEventListener('input', paint);
    d.addEventListener('click', e => { const b = e.target.closest('.sr'); if (b) return go2(res[+b.dataset.i]); if (e.target === d || e.target.closest('[data-x]')) close(); });
    $('#sq').focus();
  }
  $('#searchBtn').addEventListener('click', openSearch);
  document.addEventListener('keydown', e => {
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(tag))) { e.preventDefault(); openSearch(); }
  });

  function pageProject() {
    const bom = [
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
    ];
    window.__shop = { main: bom, cart: [
      ['U1', 'W25Q128JVSIQ', 'SOIC‑8', 1, 'ROM do jogo (16 MB)'],
      ['U2', 'FM25V02A', 'SOIC‑8', 1, 'Saves (FRAM 32 KB)'],
      ['C1, C2', '100 nF', '0603', 2, 'Desacoplamento'],
      ['R1, R2', '10 kΩ', '0603', 2, 'Pull‑up dos CS']
    ] };
    const pins = [
      ['GP0 / GP1', 'UART0 TX / RX', 'Debug (printf)'],
      ['GP2–GP5', 'BTN_UP, BTN_DOWN, BTN_LEFT, BTN_RIGHT', 'Entradas com pull‑up, ativas a baixo'],
      ['GP6–GP9', 'BTN_A, BTN_B, BTN_START, BTN_SELECT', 'Entradas com pull‑up, ativas a baixo'],
      ['GP10 / GP11 / GP12', 'CART_SCK / CART_MOSI / CART_MISO', 'SPI1'],
      ['GP13 / GP14', 'CART_CS_ROM / CART_CS_SAVE', 'Chip selects do cartucho'],
      ['GP15', 'CART_DET', 'Pull‑up; 0 = cartucho presente'],
      ['GP16', 'LCD_DC', 'Dados/Comando'],
      ['GP17 / GP18 / GP19', 'LCD_CS / LCD_SCK / LCD_MOSI', 'SPI0'],
      ['GP20 / GP21', 'LCD_RST / LCD_BL', 'BL por PWM → Q2'],
      ['GP22', 'AUDIO_PWM', '→ filtro RC → PAM8302'],
      ['GP23', 'AMP_SD', 'Desliga o amplificador em silêncio'],
      ['GP24', 'VIB', '→ Q3 → motor'],
      ['GP25', 'LED_STATUS', 'LED de estado'],
      ['GP26 (ADC0)', 'VBAT_SENSE', 'Divisor 100k/100k'],
      ['GP28', 'CHG_STAT', 'Estado do MCP73831']
    ];
    const phases = [
      ['Fase 1 — Protótipo em breadboard', 'Raspberry Pi Pico + módulo ST7789 + 8 botões + PAM8302 em módulo. Escreve os drivers de ecrã, input e áudio. Faz um jogo simples (Pong ou Snake) a 60 FPS.', ['eletricidade', 'mcu', 'video']],
      ['Fase 2 — Cartucho de protótipo', 'Módulo W25Q numa placa perfurada com um conector de borda. Escreve o leitor de cabeçalho, o CRC32 e o "flasher" por USB.', ['cartuchos', 'protocolos']],
      ['Fase 3 — Esquema completo no KiCad', 'Folhas: Alimentação, MCU (copiar o design de referência do RP2040), Ecrã, Áudio, Input, Cartucho. ERC a zero.', ['kicad', 'kicadpratica', 'alimentacao']],
      ['Fase 4 — Layout rev‑A', '4 camadas (Sinal/GND/Alimentação/Sinal). Mecânica primeiro, depois MCU, flash e cristal. DRC a zero. Exporta STEP e desenha a caixa em paralelo.', ['camadas', 'layout']],
      ['Fase 5 — Fabrico e bring‑up', 'Encomenda 5 placas + stencil (ou PCBA). Segue a checklist de bring‑up. Regista a errata.', ['fabrico', 'debug']],
      ['Fase 6 — PCB do cartucho', '2 camadas, espessura do slot, ouro duro e chanfro nos dedos, GND/3V3 mais longos, pull‑ups nos CS.', ['cartuchos', 'mappers']],
      ['Fase 7 — Firmware de sistema', 'Arranque, menu, deteção de cartucho, saves em FRAM, gestão da bateria, dois núcleos.', ['firmware']],
      ['Fase 8 — Rev‑B e produto', 'Corrige a errata, finaliza caixa, membranas, embalagem. Publica o hardware e o SDK.', ['produto']]
    ];
    const title = id => (MODS.find(m => m.id === id) || {}).title;
    main.innerHTML = `
    <div class="eyebrow">Projeto final</div>
    <h1 style="margin-top:8px;font-size:var(--text-xl)">PIXEL‑1: a tua consola portátil com cartuchos</h1>
    <p class="lead" style="margin-top:10px">Tudo o que aprendeste, junto numa consola real. Usa esta página como guia de construção: especificações, diagrama, lista de materiais, pinout e as fases do projeto.</p>
    <figure style="padding:0;overflow:hidden">${heroBoard()}</figure>
    <h2>Especificações</h2>
    <div class="tbl-wrap"><table>
      <tr><th>Bloco</th><th>Escolha</th></tr>
      <tr><td>CPU</td><td>RP2040, 2× Cortex‑M0+ a 133 MHz, 264 KB SRAM</td></tr>
      <tr><td>Firmware</td><td>16 MB QSPI (W25Q128)</td></tr>
      <tr><td>Ecrã</td><td>2,4" IPS 320×240, ST7789, SPI até 62,5 MHz (confirma a versão do controlador)</td></tr>
      <tr><td>Áudio</td><td>PWM 8 bits a 22 050 Hz → PAM8302 → altifalante 8 Ω</td></tr>
      <tr><td>Input</td><td>Cruz + A, B, Start, Select (8 botões), vibração</td></tr>
      <tr><td>Cartucho</td><td>SPI: flash W25Q128 (jogo) + FRAM 32 KB (saves), conector de borda de 10 contactos</td></tr>
      <tr><td>Energia</td><td>USB‑C 5 V, LiPo 1200 mAh, MCP73831, power path, LDO 3,3 V</td></tr>
      <tr><td>Placa</td><td>4 camadas, 1,6 mm, ENIG</td></tr>
    </table></div>
    <h2>Fases do projeto</h2>
    <ol class="steps">${phases.map(([t, d, ms]) => `<li><b>${t}</b><p style="margin:4px 0 6px">${d}</p><span class="mono" style="font-size:.75rem;color:var(--muted)">Módulos: ${ms.map(id => `<a href="#/m/${id}">${title(id)}</a>`).join(' · ')}</span></li>`).join('')}</ol>
    <div class="cta-row" style="margin-top:18px"><a class="btn primary" href="#/ficheiros">Ficheiros prontos (KiCad e firmware)</a><a class="btn" href="#/variantes">Variantes do projeto</a></div>
    <h2>Lista de compras (BOM)</h2>
    <p>Cada linha tem ligações de pesquisa às lojas, uma caixa "Já tenho" e um campo para o preço. Define quantas consolas e cartuchos queres e vê o total.</p>
    <div data-shop></div>
    <h2>Pinout do RP2040</h2>
    <div class="tbl-wrap"><table><tr><th>GPIO</th><th>Sinal</th><th>Notas</th></tr>${pins.map(r => `<tr><td class="mono">${r[0]}</td><td class="mono">${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</table></div>
    <h2>Checklist antes de encomendar a PCB</h2>
    <ul class="checklist">${[
      'ERC sem erros e todos os pinos não usados marcados com "no connect".',
      'Cada footprint verificado contra a ficha técnica; impressão 1:1 em papel com os componentes por cima.',
      'Pinout do módulo de ecrã confirmado no exemplar que tens na mão.',
      'Condensadores de 100 nF junto a cada IOVDD/DVDD do RP2040, cristal a menos de 5 mm.',
      'Flash QSPI a menos de 10 mm do RP2040, pistas curtas.',
      'USB: par diferencial, 27 Ω série, ESD junto ao conector, 5,1 kΩ em CC1 e CC2.',
      'Plano de GND contínuo em L2, stitching vias nas bordas.',
      'Conector do cartucho com chave mecânica e pull‑up em CART_DET.',
      'Pontos de teste: 3V3, VBAT, VBUS, GND, SWCLK, SWDIO, UART TX/RX.',
      'Serigrafia: polaridades, pino 1, nome, revisão e data.',
      'DRC sem erros com as regras do fabricante.',
      'Gerbers revistos num visualizador antes de enviar.'
    ].map(t => `<li><input type="checkbox" aria-label="feito"><span>${t}</span></li>`).join('')}</ul>
    <h2>Esqueleto de firmware</h2>
<pre><code><span class="c">// main.c — PIXEL-1</span>
<span class="k">int</span> main(<span class="k">void</span>) {
    board_init();            <span class="c">// relógios, GPIO, pull-ups</span>
    lcd_init(); lcd_backlight_fade(<span class="n">0</span>, <span class="n">70</span>);
    audio_init(<span class="n">22050</span>);
    multicore_launch_core1(core1_main);   <span class="c">// vídeo + áudio</span>

    <span class="k">const</span> game_t *g = &builtin_menu;
    <span class="k">if</span> (cart_present() && cart_read_header(&hdr) && cart_valid(&hdr))
        g = cart_load(&hdr);
    run_game(g);             <span class="c">// ciclo a 60 FPS (ver módulo Firmware)</span>
}</code></pre>
    ${footer}`;
  }

  function pageNotFound() { main.innerHTML = `<h1 style="font-size:var(--text-xl)">Página não encontrada</h1><p class="lead">Esta página não existe. <a href="#/">Voltar ao curso</a>.</p>`; }

  /* ---------- Copiar código ---------- */
  function addCopy() {
    main.querySelectorAll('pre').forEach(p => {
      if (p.querySelector('.copy-btn')) return;
      const b = document.createElement('button'); b.className = 'copy-btn'; b.textContent = 'copiar'; b.type = 'button';
      b.addEventListener('click', () => {
        const txt = p.querySelector('code').innerText;
        const ok = () => { b.textContent = 'copiado'; setTimeout(() => (b.textContent = 'copiar'), 1200); };
        try { navigator.clipboard.writeText(txt).then(ok, () => { b.textContent = 'seleciona e copia'; }); } catch (e) { b.textContent = 'seleciona e copia'; }
      });
      p.appendChild(b);
    });
  }

  /* ---------- Router com histórico próprio ---------- */
  // Histórico em memória: funciona mesmo quando o navegador bloqueia o History API (pré-visualizações, iframes).
  let stack = [];
  let hist = false; // true se o History API do navegador estiver a funcionar
  const readHash = () => { try { return location.hash.replace(/^#/, '') || '/'; } catch (e) { return '/'; } };
  let current = readHash();
  const backBtn = $('#backBtn');
  const syncBack = () => { backBtn.hidden = stack.length === 0; };
  function go(path, push = true) {
    path = path || '/';
    if (path === current) { closeMenu(); window.scrollTo(0, 0); return; }
    if (push) {
      stack.push(current);
      if (hist) { try { history.pushState({ p: path, i: stack.length }, '', '#' + path); } catch (e) { hist = false; } }
    }
    current = path; closeMenu(); route(); syncBack();
  }
  function back() {
    if (isOpen()) { closeMenu(); return true; }
    if (!stack.length) return false;
    if (hist) { try { history.back(); return true; } catch (e) { hist = false; } }
    current = stack.pop(); route(); syncBack(); return true;
  }
  window.appBack = back;
  backBtn.addEventListener('click', () => back());
  try { history.replaceState({ p: current, i: 0 }, '', '#' + current); hist = true; } catch (e) { hist = false; }
  window.addEventListener('popstate', e => {
    const st = e.state;
    if (!st || typeof st.i !== 'number') return;
    if (st.i < stack.length) stack = stack.slice(0, st.i);
    else while (stack.length < st.i) stack.push(current);
    current = st.p; closeMenu(); route(); syncBack();
  });
  window.addEventListener('hashchange', () => { const h = readHash(); if (h !== current) go(h, !hist); });
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const a = e.target.closest('a[href^="#/"]'); if (!a) return;
    e.preventDefault(); go(a.getAttribute('href').slice(1));
  });


  /* ---------- Ficheiros prontos ---------- */
  function pageFiles() {
    const F = window.FILES || {}, web = /^https?:$/.test(location.protocol);
    const desc = { 'kicad/LEIAME.md': 'Como usar o projeto', 'kicad/pixel1.kicad_pro': 'Projeto e classes de pistas', 'kicad/pixel1.kicad_sch': 'Esquema raiz com 6 folhas desenhadas (ERC a zero)', 'kicad/pixel1.kicad_pcb': 'Placa 90×56 mm com pegadas e ligações (por posicionar)', 'kicad/bom_pixel1.csv': 'Lista de materiais', 'kicad/pinout_pixel1.csv': 'Mapa de pinos', 'firmware/README.md': 'Guia do firmware', 'firmware/CMakeLists.txt': 'Compilação com o Pico SDK', 'firmware/src/chip8.c': 'Núcleo CHIP‑8 (testado no PC)', 'firmware/src/cart.c': 'Validação do cartucho e CRC32 (testado no PC)', 'firmware/src/hal_pico.c': 'Hardware: ecrã, botões, áudio, cartucho (não testado em placa)', 'firmware/src/main.c': 'Arranque e game loop a 60 FPS', 'firmware/tools/make_cart.py': 'Cria o ficheiro de cartucho', 'firmware/tests/test_core.c': 'Testes automáticos no PC', 'firmware/tests/test_games.c': 'Testes dos jogos de exemplo com teclas simuladas', 'firmware/tools/c8asm.py': 'Mini-assemblador CHIP‑8 (escreve jogos em texto)', 'firmware/src/m6502.c': 'Núcleo 6502 (passa o teste funcional de Dormann)', 'firmware/src/pix6502.c': 'Máquina PIXEL‑6502: ecrã 32×32 e teclas', 'firmware/tools/asm6502.py': 'Mini-assemblador 6502', 'firmware/tests/test_6502.c': 'Testes do 6502 e dos programas de exemplo' };
    const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const group = (title, pre, zip, note) => {
      const names = Object.keys(F).filter(k => k.startsWith(pre) && !k.endsWith('.ch8')).sort((x, y) => (desc[y] ? 1 : 0) - (desc[x] ? 1 : 0) || x.localeCompare(y));
      return `<h2>${title}</h2><p>${note}</p>
      ${web ? `<p><a class="btn primary" href="downloads/${zip}" download>Descarregar ${zip}</a></p>` : '<p class="note">No APK não há descarga direta: abre cada ficheiro abaixo e usa "copiar".</p>'}
      ${names.map(n => `<details class="fdet"><summary><span class="mono">${n.split('/').slice(1).join('/')}</span>${desc[n] ? `<small>${desc[n]}</small>` : ''}</summary><pre><code>${esc(F[n])}</code></pre></details>`).join('')}`;
    };
    main.innerHTML = `<div class="eyebrow">Projeto final</div><h1 style="margin-top:8px;font-size:var(--text-xl)">Ficheiros prontos</h1>
    <p class="lead" style="margin-top:10px">Um projeto KiCad de partida para a PIXEL‑1 e o firmware base com testes. Usa‑os para treinar o fluxo completo.</p>
    <div class="callout warn"><b class="t">O que está testado e o que não está</b><p>O núcleo CHIP‑8, o formato de cartucho e o CRC32 foram compilados e testados no PC. A cada alteração, o repositório no GitHub compila o firmware com o Pico SDK 2.1.1 e confirma que os ficheiros KiCad são lidos sem erros. Isso prova que compila, não que funciona: o firmware nunca correu numa placa. O esquema passou no ERC do KiCad 9 (linha de comandos, 0 violações), mas nunca foi aberto na interface gráfica e a PCB não está posicionada nem encaminhada. Trata‑os como ponto de partida a rever.</p></div>
    ${group('Projeto KiCad', 'kicad/', 'pixel1-kicad.zip', 'Esquema completo em 6 folhas (ERC a zero no KiCad 9), pegadas com redes na placa, regras de pistas, lista de materiais e pinout. A PCB ainda não está posicionada nem encaminhada.')}
    ${group('Firmware base', 'firmware/', 'pixel1-firmware.zip', 'Emulador CHIP‑8, formato de cartucho PXL1, ferramentas e testes. Segue o módulo <a href="#/m/emulador">Firmware de emulador</a>.')}
    ${footer}`;
  }

  /* ---------- Variantes ---------- */
  function pageVariants() {
    main.innerHTML = `<div class="eyebrow">Projeto final</div><h1 style="margin-top:8px;font-size:var(--text-xl)">Variantes da PIXEL‑1</h1>
    <p class="lead" style="margin-top:10px">A PIXEL‑1 usa o RP2040 e um ecrã de 2,4". Estas variantes mudam o microcontrolador ou o ecrã, cada uma com os seus compromissos.</p>
    <div class="callout"><b class="t">Valores orientativos</b><p>Os valores principais foram conferidos nas fichas técnicas (ver <a href="#/fontes">Fontes e verificação</a>). Confirma sempre na ficha técnica da versão exata que vais comprar.</p></div>
    <div class="tbl-wrap"><table>
    <tr><th></th><th>RP2040 (base)</th><th>ESP32‑S3</th><th>STM32F405</th></tr>
    <tr><td>Núcleo</td><td>2× Cortex‑M0+ até 133 MHz</td><td>2× Xtensa LX7 até 240 MHz</td><td>Cortex‑M4F até 168 MHz</td></tr>
    <tr><td>SRAM interna</td><td>264 KB</td><td>512 KB</td><td>192 KB</td></tr>
    <tr><td>Flash do programa</td><td>Externa (QSPI)</td><td>Externa, normalmente dentro do módulo</td><td>1 MB interna</td></tr>
    <tr><td>Rádio</td><td>Não</td><td>Wi‑Fi e Bluetooth LE</td><td>Não</td></tr>
    <tr><td>Vírgula flutuante</td><td>Por software</td><td>Unidade de 32 bits</td><td>Unidade de 32 bits</td></tr>
    <tr><td>Montagem</td><td>QFN‑56 + flash externa</td><td>Módulo com antena integrada</td><td>LQFP, mais pinos para encaminhar</td></tr>
    </table></div>
    <h2>ESP32‑S3</h2>
    <ul>
    <li>Usa um <b>módulo</b> (por exemplo, ESP32‑S3‑WROOM‑1): traz flash, cristal e antena. Poupas layout de RF, mas respeita a zona livre de cobre junto à antena indicada na ficha técnica.</li>
    <li>Cuidado com os <b>strapping pins</b> (como o GPIO0) e com os GPIO reservados pela PSRAM nos módulos que a incluem. Revê o pinout antes de copiar o da PIXEL‑1.</li>
    <li>O Wi‑Fi causa picos de corrente: dimensiona o regulador de 3,3 V com folga e confirma o valor máximo na ficha técnica.</li>
    <li>Tem USB nativo, por isso programas e depuras sem chip USB‑UART adicional.</li>
    </ul>
    <h2>STM32F405</h2>
    <ul>
    <li>Tem unidade de vírgula flutuante e interface de memória externa (FSMC, nos encapsulamentos maiores) para ecrãs paralelos, mas a RAM do sistema (192 KB, incluindo 64 KB de memória CCM, segundo a ficha técnica da ST) é menor do que a do RP2040.</li>
    <li>Precisa de cristal, de todos os pinos de alimentação desacoplados e dos condensadores dos pinos VCAP (consulta o esquema de referência).</li>
    <li>Arranque por DFU através do USB com o pino BOOT0 a nível alto, o que substitui o botão BOOTSEL do RP2040.</li>
    <li>Programa‑se em C com STM32CubeIDE ou CMake; o núcleo CHIP‑8 do pacote de firmware compila sem alterações, só mudas a camada de hardware.</li>
    </ul>
    <h2>Ecrã maior</h2>
    <ul>
    <li>Um ecrã de 480×320 com 2 bytes por pixel precisa de cerca de 300 KB de framebuffer: não cabe na RAM do RP2040. Usa buffer parcial por faixas ou outro microcontrolador.</li>
    <li>Em SPI a largura de banda limita os FPS; um barramento paralelo de 16 bits envia um pixel por ciclo de relógio.</li>
    <li>A retroiluminação consome mais: revê o MOSFET Q2, a bateria e o carregador.</li>
    <li>A placa cresce; refaz o contorno, os furos e a posição do cartucho.</li>
    </ul>
    <h2>Calculadora</h2>
    <div data-tool="variantes"></div>
    <p><a class="btn" href="#/ficheiros">Ficheiros prontos</a> <a class="btn" href="#/m/emulador">Módulo de emulador</a></p>
    ${footer}`;
  }

  /* ---------- Fontes ---------- */
  function pageSources() {
    const ok = [
      ['RP2040', '2 núcleos Cortex‑M0+ até 133 MHz, 264 kB de SRAM, QFN‑56 7×7 mm, até 16 MB de flash QSPI', 'Raspberry Pi', 'https://pip-assets.raspberrypi.com/categories/814-rp2040/documents/RP-008371-DS-1-rp2040-datasheet.pdf'],
      ['MCP73831', 'Corrente de carga = 1000 / R_PROG (kΩ) mA; gama 15 a 500 mA; 2 kΩ dá cerca de 505 mA típicos', 'Microchip', 'https://www.mouser.com/pdfDocs/MCP73831_Datasheet.pdf'],
      ['ESP32‑S3', '2 núcleos Xtensa LX7 até 240 MHz, 512 KB de SRAM; pinos de arranque GPIO0, 3, 45 e 46; GPIO33 a 37 ocupados em variantes com PSRAM octal', 'Espressif', 'https://documentation.espressif.com/esp32-s3_datasheet_en.pdf'],
      ['STM32F405', 'Cortex‑M4F até 168 MHz, até 1 MB de flash, 192 KB de SRAM (incluindo 64 KB de CCM), dois condensadores de 2,2 µF em VCAP_1 e VCAP_2', 'STMicroelectronics', 'https://www.st.com/resource/en/datasheet/DM00037051.pdf'],
      ['AP2112K‑3.3', 'LDO de 3,3 V, 600 mA mínimos, queda típica de 250 mV a 600 mA, SOT‑25', 'Diodes Inc.', 'https://cdn.sparkfun.com/assets/1/7/c/5/f/AP2112_Datasheet.pdf'],
      ['PAM8302A', 'Amplificador classe D mono, 2,5 W a 10 % THD em 4 Ω com 5 V; alimentação de 2 a 5,5 V; SO‑8 (sufixo AD)', 'Diodes Inc.', 'https://www.diodes.com/assets/Datasheets/PAM8302A.pdf'],
      ['W25Q128JV', '128 Mbit (16 MB), SPI até 133 MHz, SOIC‑8 de 208 mil (W25Q128JVSIQ)', 'Winbond', 'https://www.winbond.com/resource-files/w25q128jv%20revf%2003272018%20plus.pdf'],
      ['FM25V02A', 'F‑RAM de 256 Kbit (32K × 8), SPI até 40 MHz, 2,0 a 3,6 V, SOIC‑8', 'Infineon (Cypress)', 'https://www.mouser.com/datasheet/3/70/1/infineon_fm25v02a_256_kbit_32k_8_serial_spi_f_ram_datasheet_en.pdf'],
      ['ST7789V / V2 / V3', 'Ciclo de relógio de escrita SPI: 66 ns no ST7789V (cerca de 15 MHz) e 16 ns no V2 e V3 (62,5 MHz)', 'Sitronix', 'https://www.elecrow.com/download/Driver_IC_Datasheet_ST7789V_SPEC_V1.2.pdf'],
      ['SS14', 'Schottky de 40 V e 1 A, encapsulamento SMA (DO‑214AC), queda máxima de cerca de 0,5 V a 1 A (varia com o fabricante, 0,5 a 0,75 V)', 'onsemi (distribuidor Farnell)', 'https://uk.farnell.com/onsemi/ss14/diode-schottky-1a-40v-smd/dp/1467537'],
      ['USBLC6‑2SC6', 'Proteção ESD de 2 linhas de dados e do VBUS, cerca de 2,5 pF por linha, SOT‑23‑6L, indicada para USB 2.0 de alta velocidade', 'STMicroelectronics', 'https://www.st.com/resource/en/datasheet/usblc6-2.pdf'],
      ['AO3401A', 'MOSFET de canal P de 30 V, VGS máximo ±12 V, limiar de −0,5 a −1,3 V, 4 A, SOT‑23', 'Alpha & Omega', 'https://www.aosmd.com/res/datasheets/AO3401A.pdf'],
      ['AO3400A', 'MOSFET de canal N de 30 V, VGS máximo ±12 V, limiar de 0,65 a 1,45 V, 5,7 A, SOT‑23', 'Alpha & Omega', 'https://www.aosmd.com/res/datasheets/AO3400A.pdf'],
      ['Cristal de 12 MHz (RP2040)', 'Cristal ABM8‑272‑T3 de 12 MHz com CL = 10 pF e ESR máx. de 50 Ω: dois condensadores de 15 pF e uma resistência de 1 kΩ em série', 'Raspberry Pi', 'https://pip-assets.raspberrypi.com/categories/814-rp2040/documents/RP-008279-DS-2-hardware-design-with-rp2040.pdf'],
      ['STM32F4 — DFU e BOOT0', 'Com BOOT0 = 1 e BOOT1 = 0 arranca a memória de sistema; o DFU usa o USB OTG FS nos pinos PA11 e PA12 no F405/F407', 'STMicroelectronics (AN4488)', 'https://www.st.com/resource/en/application_note/DM00115714.pdf'],
      ['STM32F405 — FSMC', 'FSMC completa só em LQFP144, LQFP176 e UFBGA176; em LQFP100 e WLCSP90 só o banco 1 (NE1, NOR/PSRAM multiplexada) ou o banco 2 (NAND)', 'STMicroelectronics', 'https://www.st.com/resource/en/datasheet/DM00037051.pdf']
    ];
    const no = ['Díodo BAT54 (já não é usado no esquema; o projeto usa SS14)', 'Pinos e dimensões dos módulos de ecrã e dos conectores: variam de módulo para módulo, confirma na folha do que comprares', 'Referências exatas de fabricante dos condensadores, resistências e conectores (a lista de materiais indica só valor e encapsulamento)'];
    main.innerHTML = `<div class="eyebrow">Projeto final</div><h1 style="margin-top:8px;font-size:var(--text-xl)">Fontes e verificação</h1>
    <p class="lead" style="margin-top:10px">Cada valor abaixo foi conferido numa ficha técnica ou nota de aplicação do fabricante durante a revisão do curso. O que continua por verificar está listado no fim.</p>
    <div class="tbl-wrap"><table class="tbl-cards"><tr><th>Componente</th><th>O que foi conferido</th><th>Fonte</th></tr>
    ${ok.map(r => `<tr><td data-l="Componente">${r[0]}</td><td data-l="Conferido">${r[1]}</td><td data-l="Fonte"><a href="${r[3]}" target="_blank" rel="noopener">${r[2]}</a></td></tr>`).join('')}</table></div>
    <h2>Correções desta revisão</h2>
    <ul><li>O ecrã ST7789: a velocidade de 62,5 MHz só vale para o V2 e o V3. O ST7789V original pede ciclos de 66 ns, cerca de 15 MHz. A calculadora e os módulos foram atualizados.</li><li>Díodo Schottky: a queda de "cerca de 0,3 V" só vale com correntes baixas. A 1 A as fichas indicam até 0,5 V ou mais, conforme o fabricante.</li><li>FSMC do STM32F405: não está completa em todos os encapsulamentos, só nos de 144 pinos ou mais.</li></ul>
    <h2>Ainda por verificar</h2>
    <div class="callout"><b class="t">Confirma antes de comprar</b><p>Estes pontos não foram comparados com uma ficha técnica nesta revisão:</p></div>
    <ul>${no.map(x => `<li>${x}</li>`).join('')}</ul>
    <p>Os preços nunca são fornecidos pelo curso: consulta sempre o fornecedor.</p>
    <p><a class="btn" href="#/variantes">Variantes do projeto</a> <a class="btn" href="#/projeto">Projeto final</a></p>
    ${footer}`;
  }

  function route() {
    const h = current;
    const parts = h.split('/').filter(Boolean);
    let active = 'home', navKey = 'home';
    if (parts[0] === 'm') { pageModule(parts[1]); active = parts[1]; navKey = 'home'; }
    else if (parts[0] === 'ferramentas' && parts[1]) { pageTool(parts[1]); active = 'ferramentas'; navKey = 'ferramentas'; }
    else if (parts[0] === 'ferramentas') { pageTools(); active = 'ferramentas'; navKey = 'ferramentas'; }
    else if (parts[0] === 'componentes') { pageComponents(); active = 'componentes'; navKey = 'componentes'; }
    else if (parts[0] === 'glossario') { pageGlossary(); active = 'glossario'; navKey = 'glossario'; }
    else if (parts[0] === 'ficheiros') { pageFiles(); active = 'ficheiros'; navKey = 'projeto'; }
    else if (parts[0] === 'variantes') { pageVariants(); active = 'variantes'; navKey = 'projeto'; }
    else if (parts[0] === 'fontes') { pageSources(); active = 'fontes'; navKey = 'projeto'; }
    else if (parts[0] === 'certificado') { pageCert(); active = 'home'; navKey = 'home'; }
    else if (parts[0] === 'projeto') { pageProject(); active = 'projeto'; navKey = 'projeto'; }
    else pageHome();
    document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('active', a.dataset.nav === navKey));
    renderSidebar(active);
    window.mountTools(main); if (window.mountShop && window.__shop && main.querySelector('[data-shop]')) window.mountShop(main, window.__shop); if (window.mountDiagrams) window.mountDiagrams(main);
    addCopy();
    window.scrollTo(0, 0);
    if (window.tutorUpdate) window.tutorUpdate({ page: parts[0] === 'm' ? 'm' : (parts[0] || 'home'), id: parts[0] === 'm' ? parts[1] : null });
    const t = main.querySelector('h1'); document.title = (t ? t.textContent + ' — ' : '') + 'Consola Lab';
  }
  try {
    const pc = new URLSearchParams(location.search).get('p');
    if (pc) {
      const o = dec(pc);
      if (o && typeof o.d === 'object') {
        done = o.d || {}; quizzes = o.q || {}; earnedSet = new Set(medals().filter(m => m.earned).map(m => m.id));
        store.set('cl_done', done); store.set('cl_quiz', quizzes);
        if (o.t === 'light' || o.t === 'dark') { theme = o.t; root.setAttribute('data-theme', theme); store.set('cl_theme', theme); }
      }
      history.replaceState(null, '', location.pathname + location.hash);
    }
  } catch (e) {}
  updateProgress();
  route(); syncBack();
})();

(function () {
  /* PWA: só em http(s); falha em silêncio dentro de pré-visualizações em iframe */
  try {
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
  } catch (e) {}
  let dp = null;
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault(); dp = e;
    const b = document.createElement('button'); b.className = 'btn primary'; b.textContent = 'Instalar app'; b.style.cssText = 'position:fixed;left:12px;bottom:calc(var(--bottom-h) + 12px);z-index:60';
    b.addEventListener('click', () => { dp.prompt(); b.remove(); }); document.body.appendChild(b);
  });
})();
