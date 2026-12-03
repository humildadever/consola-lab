/* Lista de compras interativa (estado só em memória) */
(function () {
  const st = { boards: 1, carts: 1, have: {}, price: {} };
  const clean = s => String(s).replace(/\u2011/g, '-');
  function query(r) {
    let v = clean(r[1]).replace(/\s*\/.*$/, '');
    const pas = /^[CR]/.test(r[0]) && !/^(Cristal)/.test(r[1]);
    if (pas) {
      v = v.replace(/\s*kΩ/, 'k').replace(/\s*Ω/, ' ohm').replace(/\s*µF/, 'uF').replace(/\s*nF/, 'nF').replace(/\s*pF/, 'pF');
      return (v + ' ' + clean(r[2]) + (/^R/.test(r[0]) ? ' resistor' : ' capacitor')).replace(/\s+/g, ' ');
    }
    if (/Cristal/.test(r[1])) return clean(r[1]).replace('Cristal ', '') + ' crystal ' + clean(r[2]);
    return v;
  }
  const kindGen = r => r[2] === '—' || /^(LS|M\d|BT|J3|J4|SW)/.test(r[0]);
  const enc = encodeURIComponent;
  function links(r) {
    const q = enc(query(r));
    const L = { lcsc: ['LCSC', 'https://www.lcsc.com/search?q=' + q], mouser: ['Mouser', 'https://www.mouser.com/c/?q=' + q], digikey: ['DigiKey', 'https://www.digikey.com/en/products/result?keywords=' + q], ali: ['AliExpress', 'https://www.aliexpress.com/wholesale?SearchText=' + q] };
    return (kindGen(r) ? ['ali', 'lcsc'] : ['lcsc', 'mouser', 'digikey']).map(k => L[k]);
  }
  const eur = n => n.toLocaleString('pt-PT', { style: 'currency', currency: 'EUR' });
  function mount(root, data) {
    const box = root.querySelector('[data-shop]'); if (!box) return;
    const groups = [['Placa principal', 'main', 'boards', data.main], ['Cartucho', 'cart', 'carts', data.cart]];
    const rows = [];
    groups.forEach(([, g, mk, list]) => list.forEach((r, i) => rows.push({ id: g + i, g, mk, r })));
    const qty = x => x.r[3] * st[x.mk];
    function total() {
      let t = 0, miss = 0, buy = 0;
      rows.forEach(x => { if (st.have[x.id]) return; buy++; const p = parseFloat(st.price[x.id]); if (isNaN(p)) miss++; else t += p * qty(x); });
      return { t, miss, buy };
    }
    function sum() {
      const s = total();
      box.querySelector('.shop-total').innerHTML = `<b>${eur(s.t)}</b><span>${s.buy} linhas por comprar${s.miss ? ` · ${s.miss} sem preço (preenche tu)` : ''}</span>`;
      rows.forEach(x => { const q = box.querySelector(`[data-q="${x.id}"]`); if (q) q.textContent = '×' + qty(x); });
    }
    function csv() {
      const e = v => '"' + String(v).replace(/"/g, '""') + '"';
      const out = [['Grupo', 'Ref', 'Componente', 'Encapsulamento', 'Qtd', 'Já tenho', 'Preço unit. (EUR)', 'Pesquisa'].map(e).join(',')];
      rows.forEach(x => out.push([x.g === 'main' ? 'Placa' : 'Cartucho', x.r[0], clean(x.r[1]), clean(x.r[2]), qty(x), st.have[x.id] ? 'sim' : 'não', st.price[x.id] || '', query(x.r)].map(e).join(',')));
      return out.join('\n');
    }
    let html = `<div class="shop-top"><label>Nº de consolas <select data-mk="boards">${[1, 2, 5, 10].map(n => `<option ${st.boards === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <label>Nº de cartuchos <select data-mk="carts">${[1, 2, 5, 10].map(n => `<option ${st.carts === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
      <p class="note">Os preços variam com a loja, o país e a quantidade, por isso não os preenchemos. Abre as ligações, vê o preço e escreve-o no campo: o total atualiza sozinho.</p>`;
    groups.forEach(([name, g, , list]) => {
      html += `<h3>${name}</h3><div class="shop-list">` + rows.filter(x => x.g === g).map(x => `
        <div class="shop-row ${st.have[x.id] ? 'have' : ''}" data-row="${x.id}">
          <div class="shop-main"><span class="mono ref">${x.r[0]}</span><b>${x.r[1]}</b><span class="pkg">${x.r[2]}</span><span class="mono qty" data-q="${x.id}"></span></div>
          <small>${x.r[4]}</small>
          <div class="shop-links">${links(x.r).map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${n}</a>`).join('')}</div>
          <div class="shop-ctl"><label class="chk"><input type="checkbox" data-have="${x.id}" ${st.have[x.id] ? 'checked' : ''}> Já tenho</label>
          <label class="pr">€/un. <input type="number" inputmode="decimal" min="0" step="0.01" placeholder="0,00" data-price="${x.id}" value="${st.price[x.id] || ''}" aria-label="Preço unitário de ${x.r[1]}"></label></div>
        </div>`).join('') + '</div>';
    });
    html += `<div class="shop-foot"><div class="shop-total"></div><button class="btn" data-csv>Copiar lista (CSV)</button></div><div data-csvout></div>`;
    box.innerHTML = html; sum();
    box.addEventListener('change', e => {
      const t = e.target;
      if (t.dataset.mk) { st[t.dataset.mk] = parseInt(t.value); sum(); }
      if (t.dataset.have) { st.have[t.dataset.have] = t.checked; t.closest('.shop-row').classList.toggle('have', t.checked); sum(); }
    });
    box.addEventListener('input', e => { const t = e.target; if (t.dataset.price) { st.price[t.dataset.price] = t.value; sum(); } });
    box.querySelector('[data-csv]').addEventListener('click', async () => {
      const text = csv(), out = box.querySelector('[data-csvout]');
      try { await navigator.clipboard.writeText(text); out.innerHTML = '<p class="note">Lista copiada para a área de transferência.</p>'; }
      catch (err) { out.innerHTML = '<p class="note">Seleciona e copia o texto abaixo.</p><textarea rows="8" readonly style="width:100%;font-family:var(--font-mono)"></textarea>'; const ta = out.querySelector('textarea'); ta.value = text; ta.focus(); ta.select(); }
    });
  }
  window.mountShop = mount;
})();
