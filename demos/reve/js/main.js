/* Revê — Velas y aromas · comportamiento
   Módulos: catálogo (datos → tarjetas, filtros, ficha) · navegación · revelado · hero (luz y brasas) · temporada */
(() => {
  'use strict';
  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine   = matchMedia('(pointer: fine)').matches;
  const WA = '573011441749';
  const wa = text => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  /* ---------------- datos del catálogo ----------------
     Para cambiar un precio, una foto o un texto basta con editar esta lista.
     price: número en pesos, o null = "Consultar". img: archivo en /img (o null = marcador). */
  const CATEGORIES = [
    ['todo', 'Todo'], ['latas', 'Latas'], ['vasos', 'Vasos y tazones'], ['bowls', 'Bowls'],
    ['platos', 'Platos y derretibles'], ['flores', 'Flores y bouquets'], ['kits', 'Kits'], ['bienestar', 'Bienestar']
  ];
  const PRODUCTS = [
    { id: 'lata', cat: 'latas', name: 'Lata', price: null, img: 'lata.jpg',
      desc: 'Lata con tapa y monograma, en negro, dorado, blanco o azul petróleo. La más fácil de llevar y de regalar.',
      meta: { Peso: '120 g', Colores: 'negro, dorado, blanco y azul petróleo' } },
    { id: 'vaso', cat: 'vasos', name: 'Vaso', price: 20000, img: 'vaso.jpg', tag: 'Reutilizable',
      desc: 'Vaso de yeso de bordes suaves, con tapa, en blanco o marmolado. Cuando se acaba la vela, es una matera.',
      meta: { Acabado: 'blanco o marmolado', Ideal: 'ambientes pequeños y medianos' } },
    { id: 'tazon', cat: 'vasos', name: 'Tazón', price: 60000, img: 'tazon.jpg', tag: 'Incluye fósforos',
      desc: 'Una de nuestras piezas más grandes, con un compartimento lateral para los fósforos.',
      meta: { Peso: '400 g', Incluye: 'fósforos' } },
    { id: 'bol', cat: 'bowls', name: 'Bol', price: 90000, img: 'bol.jpg', tag: 'Personalizado',
      desc: 'Nuestra pieza más grande, de varias mechas, decorada con el color y las figuras que prefieras.',
      meta: { Peso: 'aprox. 660 g', Motivos: 'cactus, playa, flores y tulipanes' } },
    { id: 'copa', cat: 'platos', name: 'Copa con plato', price: 15000, img: 'copa-con-plato.jpg', tag: 'Por temporada',
      desc: 'La copa se suma a un plato ovalado que lleva velas en figura según la temporada.',
      meta: { Motivos: 'flores, tulipanes, cactus y corazones', Aroma: 'alto porcentaje de fragancia' } },
    { id: 'corazon', cat: 'platos', name: 'Velas de corazón', price: null, img: 'velas-corazon.jpg', tag: 'Temporada', season: true,
      desc: 'Corazones con textura sobre plato, para regalar en fechas especiales.',
      meta: { Elige: 'color y aroma' } },
    { id: 'kit', cat: 'kits', name: 'Kit Carrusel y Altair', price: 50000, img: null, tag: 'Kit completo',
      desc: 'Dos moldes propios con su base. Se consiguen juntos o por separado, cada uno con su platico.',
      meta: { 'Solo Carrusel': '$25.000', 'Solo Altair': '$35.000', Elige: 'aroma' } },
    { id: 'bq-p', cat: 'flores', name: 'Bouquet pequeño', price: null, img: 'bouquet-pequeno.jpg', tag: 'Edición limitada', season: true,
      desc: 'Ramo de velas en forma de flor, con papel kraft y follaje. Un detalle para el Día de la Madre o Amor y Amistad.',
      meta: { Tamaño: 'pequeño' } },
    { id: 'bq-g', cat: 'flores', name: 'Bouquet grande', price: null, img: 'bouquet-grande.jpg', tag: 'Edición limitada', season: true,
      desc: 'Versión de mayor tamaño, con más flores y combinaciones de color.',
      meta: { Tamaño: 'grande' } },
    { id: 'masaje', cat: 'bienestar', name: 'Vela de masajes', price: null, img: null, tag: 'Bienestar',
      desc: 'Vela en forma de gota para rutinas de relajación y cuidado personal.', meta: {} },
    { id: 'dona', cat: 'bienestar', name: 'Donas hidratantes', price: null, img: null, tag: 'Bienestar',
      desc: 'Producto de cuidado personal, complementario a nuestra línea de velas.', meta: {} },
    { id: 'bruma', cat: 'bienestar', name: 'Brumas', price: null, img: null, tag: 'Ambienta la casa',
      desc: 'Elaboradas con alcohol, agua y otros ingredientes, en frasco con atomizador. Para vinos, toallas, sábanas y cortinas.', meta: {} }
  ];
  const AROMAS = ['Bayas de Açai', 'Sandía', 'Ron Premium', 'Café Mocca', 'Arena Rosada', 'Flor de Begonia', 'Vainilla Francesa', 'Lychee Azucarado'];
  const SEASONS = [['Mujer', 'marzo', 2], ['Madre', 'mayo', 4], ['Padre', 'junio', 5], ['Amor y Amistad', 'septiembre', 8], ['Navidad', 'diciembre', 11]];

  const money = n => '$' + n.toLocaleString('es-CO');
  const ph = '<svg aria-hidden="true"><use href="#rmark"/></svg>';

  /* ---------------- catálogo ---------------- */
  const grid = $('#cards'), filters = $('#filters');
  let current = 'todo';

  filters.innerHTML = CATEGORIES.map(([k, l]) =>
    `<button class="chip" type="button" data-cat="${k}" aria-pressed="${k === 'todo'}">${l}</button>`).join('');

  function card(p, i) {
    const thumb = p.img
      ? `<div class="thumb"><div class="im" style="background-image:url('img/${p.img}')"></div>${p.tag ? `<span class="badge">${esc(p.tag)}</span>` : ''}</div>`
      : `<div class="thumb empty">${ph}<small>Foto próximamente</small>${p.tag ? `<span class="badge">${esc(p.tag)}</span>` : ''}</div>`;
    const meta = Object.entries(p.meta).slice(0, 2).map(([k, v]) => `<b>${esc(k)}:</b> ${esc(v)}`).join(' · ');
    return `<article class="card" style="--i:${i}">
      ${thumb}
      <div class="body">
        <h3><button type="button" data-id="${p.id}" aria-haspopup="dialog">${esc(p.name)}</button></h3>
        <p class="desc">${esc(p.desc)}</p>
        ${meta ? `<p class="meta">${meta}</p>` : ''}
        <div class="price-row">
          <span class="price ${p.price ? '' : 'ask'}">${p.price ? money(p.price) : 'Consultar'}</span>
          <span class="more" aria-hidden="true">Ver ficha</span>
        </div>
      </div></article>`;
  }
  function render() {
    const list = PRODUCTS.filter(p => current === 'todo' || p.cat === current);
    grid.innerHTML = list.map(card).join('');
    if (!reduce && fine) tilt($$('.card', grid));
  }
  filters.addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    current = b.dataset.cat;
    $$('.chip', filters).forEach(c => c.setAttribute('aria-pressed', c === b));
    render();
  });

  /* ficha de producto */
  const sheet = $('#sheet');
  function openSheet(id) {
    const p = PRODUCTS.find(x => x.id === id); if (!p) return;
    $('.sheet-img', sheet).className = 'sheet-img' + (p.img ? '' : ' empty');
    $('.sheet-img', sheet).innerHTML = p.img ? `<div class="im" style="background-image:url('img/${p.img}')"></div>` : ph;
    $('#sheetTag', sheet).textContent = p.tag || CATEGORIES.find(c => c[0] === p.cat)[1];
    $('#sheetTitle', sheet).textContent = p.name;
    $('#sheetDesc', sheet).textContent = p.desc;
    const rows = Object.entries(p.meta);
    $('#sheetMeta', sheet).innerHTML = rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('');
    $('#sheetMeta', sheet).hidden = !rows.length;
    $('#sheetPrice', sheet).textContent = p.price ? money(p.price) : 'Precio por consultar';
    $('#sheetWa', sheet).href = wa(`Hola, me interesa ${p.name}${p.price ? ' (' + money(p.price) + ')' : ''}. ¿Me das más información?`);
    sheet.showModal();
  }
  grid.addEventListener('click', e => { const b = e.target.closest('button[data-id]'); if (b) openSheet(b.dataset.id); });
  $('.sheet-close', sheet).addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });   // clic en el fondo

  /* inclinación suave de tarjetas (solo con ratón) */
  function tilt(els) {
    els.forEach(c => {
      c.addEventListener('mousemove', e => {
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.transform = `perspective(900px) rotateY(${x * 4}deg) rotateX(${-y * 4}deg) translateY(-6px)`;
      });
      c.addEventListener('mouseleave', () => { c.style.transform = ''; });
    });
  }

  /* aromas, cinta y temporadas */
  $('#aromaList').innerHTML = AROMAS.map((a, i) => `<li class="rv" style="--d:${(i % 4) * .05}s"><span>${esc(a)}</span></li>`).join('');
  const strip = AROMAS.map(a => `<span>${esc(a)}</span>`).join('');
  $('#tick').innerHTML = strip.repeat(4);
  const month = new Date().getMonth();
  $('#seasonList').innerHTML = SEASONS.map(([n, m, k]) =>
    `<li${k === month ? ' class="now" aria-current="true"' : ''}><b>${n}</b> · ${m}</li>`).join('');

  /* WhatsApp prellenado en los botones generales */
  $$('[data-wa]').forEach(a => { a.href = wa(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });

  render();

  /* ---------------- navegación y scroll ---------------- */
  const nav = $('#nav'), prog = $('#progress'), links = $('#navLinks'), toggle = $('#navToggle'), par = $('#parImg');
  toggle.addEventListener('click', () => { toggle.setAttribute('aria-expanded', links.classList.toggle('open')); });
  links.addEventListener('click', e => { if (e.target.closest('a')) { links.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); } });
  addEventListener('keydown', e => { if (e.key === 'Escape' && links.classList.contains('open')) { links.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); toggle.focus(); } });

  let ticking = false;
  const onScroll = () => {
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    nav.classList.toggle('scrolled', y > 60);
    prog.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    if (par && !reduce) {
      const r = par.parentElement.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) par.style.transform = `translateY(${((r.top + r.height / 2 - innerHeight / 2) / innerHeight) * -40}px)`;
    }
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* revelado al hacer scroll y enlace activo */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  $$('.rv').forEach(el => io.observe(el));
  const so = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) $$('a', links).forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
  }), { threshold: .35 });
  $$('main > section[id], footer[id]').forEach(s => so.observe(s));

  /* ---------------- hero: luz del cursor y brasas ---------------- */
  const hero = $('#inicio'), spot = $('#spot'), cv = $('#embers'), ctx = cv.getContext('2d');
  if (!reduce && fine) hero.addEventListener('mousemove', e => {
    const r = hero.getBoundingClientRect();
    spot.style.setProperty('--mx', e.clientX - r.left + 'px'); spot.style.setProperty('--my', e.clientY - r.top + 'px');
  });

  const dpr = Math.min(devicePixelRatio || 1, 2);
  let W = 0, H = 0, ox = 0, oy = 0;
  const parts = [];
  function measure() {
    W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const f = $('.flame').getBoundingClientRect(), r = cv.getBoundingClientRect();
    ox = f.left + f.width / 2 - r.left; oy = f.top - r.top + 10;       // posición de la llama, medida una sola vez
  }
  const dust = () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .12, vy: -.05 - Math.random() * .1, r: Math.random() * 1.2 + .3, life: Math.random(), d: .0006 + Math.random() * .0008, dust: true });
  const ember = () => ({ x: ox + (Math.random() - .5) * 14, y: oy, vx: (Math.random() - .5) * .35, vy: -.5 - Math.random() * .9, r: Math.random() * 1.6 + .5, life: 1, d: .004 + Math.random() * .006 });
  let raf = 0, last = 0;
  function frame(ts) {
    ctx.clearRect(0, 0, W, H);
    if (ts - last > 120 && parts.length < 90) { parts.push(ember()); last = ts; }
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.x += p.vx + (p.dust ? 0 : Math.sin((p.y + i) * .02) * .25); p.y += p.vy; p.life -= p.d;
      if (p.life <= 0) { if (p.dust) { parts[i] = dust(); parts[i].y = H + 5; parts[i].life = 1; } else parts.splice(i, 1); continue; }
      ctx.beginPath();
      if (p.dust) { ctx.shadowBlur = 0; ctx.fillStyle = `rgba(255,244,152,${.25 * Math.sin(p.life * Math.PI)})`; }
      else { ctx.shadowColor = 'rgba(255,190,90,.9)'; ctx.shadowBlur = 8; ctx.fillStyle = `rgba(255,214,130,${.9 * Math.min(1, p.life * 2)})`; }
      ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
    }
    raf = requestAnimationFrame(frame);
  }
  const start = () => { if (!raf && !reduce) raf = requestAnimationFrame(frame); };
  const stop  = () => { cancelAnimationFrame(raf); raf = 0; };
  measure(); addEventListener('resize', measure);
  document.fonts?.ready.then(measure);
  for (let i = 0; i < 40; i++) parts.push(dust());
  // la animación solo corre mientras el hero se ve y la pestaña está activa
  new IntersectionObserver(([e]) => e.isIntersecting ? start() : stop()).observe(hero);
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
})();
