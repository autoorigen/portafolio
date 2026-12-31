// Abre la ficha de cada proyecto
{
  const esc = Motor.esc, dlg = document.getElementById('ficha'), cards = document.getElementById('cards');
  let ultimo = null;
  function abre(i) {
    const p = PROYECTOS[i], f = FICHAS[p.nombre]; if (!f) return;
    const vids = [].concat(f.video || []);
    const enl = p.enlaces.filter(([, u]) => /^https:/.test(u));
    dlg.innerHTML = `<div class="fc"><h2 id="ft">${esc(p.nombre)}</h2><button type="button" aria-label="Cerrar">×</button></div><div class="fb">
      <p class="lead">${esc(p.que)} ${esc(p.hice)}</p><span class="status ${p.estado[0]}" style="margin-bottom:16px">${esc(p.estado[1])}</span>
      <div class="probar">${vids.map((v, k) => `<button type="button" class="b" data-video="${k}" aria-pressed="false">▶ ${esc(v.t || 'Ver el video')}</button>`).join('')}${(f.vivo || []).map(([t, u], k) => `<button type="button" class="b" data-v="${k}" aria-pressed="false">${esc(t)}</button>`).join('')}${enl.map(([t, u]) => `<a class="b" href="${esc(u)}" target="_blank" rel="noopener">${esc(t === 'Ver la demo' ? 'Abrir en otra pestaña' : t)}</a>`).join('')}</div>
      <div class="esc" id="esc"></div>${f.caps.length > 1 ? `<div class="mini">${f.caps.map(([n, t], k) => `<button type="button" data-k="${k}" aria-label="${esc(t)}"><img src="img/${n}.webp" alt=""></button>`).join('')}</div>` : ''}
      <div class="dos"><section><h3>Qué contiene</h3><ul>${f.contiene.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>
      <section><h3>Lo innovador</h3><dl>${f.innova.map(([t, d]) => `<dt>${esc(t)}</dt><dd>${esc(d)}</dd>`).join('')}</dl></section>
      <section style="grid-column:1/-1"><h3>Hacia dónde va</h3><ol class="eta">${['Idea','Demo o prueba','En uso o en línea','Crecimiento'].map((x, i) => `<li class="${i <= f.etapa ? 'y' : ''}"${i === f.etapa ? ' aria-current="step"' : ''}>${x}</li>`).join('')}</ol><ol class="sig">${f.sigue.map(x => `<li>${esc(x)}</li>`).join('')}</ol></section>
      <section><h3>Tecnologías</h3><div class="tags">${p.tec.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div></section>
      <section><h3>Así se le pide un cambio</h3><p style="margin:0">“${esc(p.orden)}”</p></section></div></div>`;
    const E = dlg.querySelector('#esc');
    const marca = (k, esFoto, vid) => { dlg.querySelectorAll('.probar button').forEach(b => b.setAttribute('aria-pressed', vid !== undefined ? b.dataset.video == vid : b.dataset.v == k)); if (!esFoto) dlg.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-pressed', false)); };
    const foto = k => { const c = f.caps[k]; E.innerHTML = c ? `<img src="img/${c[0]}.webp" alt="${esc(c[1])}"><p>${esc(c[1])}</p>` : ''; dlg.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k == k)); marca(-1, true); };
    const vivo = k => { const [t, u] = f.vivo[k], sim = u.startsWith('simulaciones/'); E.innerHTML = `<iframe class="${sim ? 'sim' : ''}" src="${esc(u)}" title="${esc(t)}"></iframe><p>${sim ? 'Versión para probar, con datos inventados.' : 'Demo en vivo: puedes usarla aquí mismo.'}</p>`; marca(k); };
    // El video no se descarga hasta que se toca reproducir: solo se ve su portada.
    const video = (n, tocar) => {
      const v = vids[n]; E.innerHTML = `<video controls playsinline preload="none" poster="${esc(v.poster)}" src="${esc(v.src)}" aria-label="${esc(v.t || 'Video')} de ${esc(p.nombre)}"></video><p>${esc(v.pie || '')}</p>`; marca(-1, false, n);
      if (tocar) E.firstChild.play().catch(() => {});
    };
    // Si el proyecto tiene video explicativo, es lo primero que se ve. Las simulaciones abren solas. Las demos completas, en celular, esperan un toque para no gastar datos.
    if (vids.length) video(0, false);
    else if (!f.vivo) foto(0);
    else if (f.vivo[0][1].startsWith('simulaciones/') || innerWidth > 700) vivo(0);
    else { foto(0); E.firstChild.insertAdjacentHTML('afterend', `<button type="button" class="b p tocar" data-v="0">${esc(f.vivo[0][0])}</button>`); }
    dlg.onclick = e => {
      if (e.target === dlg || e.target.closest('.fc button')) return dlg.close();
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.k) foto(+b.dataset.k);
      if ('video' in b.dataset) { video(+b.dataset.video, true); E.scrollIntoView({block:'start'}); }
      if (b.dataset.v) { vivo(+b.dataset.v); E.scrollIntoView({block:'start'}); }
    };
    dlg.showModal(); dlg.scrollTop = 0; document.documentElement.style.overflow = 'hidden';
  }
  window.abreFicha = (i, desde) => { ultimo = desde; abre(i); };
  addEventListener('message', e => { const m = dlg.querySelector('iframe.sim'), h = e.data && +e.data.altoSim; if (m && e.source === m.contentWindow && h > 100) m.style.height = Math.min(4000, h + 2) + 'px'; });
  dlg.addEventListener('close', () => { dlg.innerHTML = ''; document.documentElement.style.overflow = ''; if (ultimo) ultimo.focus({preventScroll:true}); });
  cards.addEventListener('click', e => { const c = e.target.closest('.card'); if (!c || e.target.closest('a')) return; ultimo = c.querySelector('.ver'); abre([...cards.children].indexOf(c)); });
}
