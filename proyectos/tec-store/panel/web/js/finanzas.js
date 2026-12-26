// Finanzas: resumen, compras y ventas por mes, y movimientos
(function () {
  const { $, $$, api, esc, plata, fecha, dia, hacer, aviso, abrir, cerrar, preguntar, campo, datosDe } = PANEL;

  const hoy = new Date(), A = hoy.getFullYear(), M = hoy.getMonth();
  const PERIODOS = { mes: ["Este mes", dia(new Date(A, M, 1)), dia(new Date(A, M + 1, 0))], anterior: ["Mes pasado", dia(new Date(A, M - 1, 1)), dia(new Date(A, M, 0))], ano: ["Este año", `${A}-01-01`, `${A}-12-31`] };
  let desde = PERIODOS.mes[1], hasta = PERIODOS.mes[2];

  async function ver(v) {
    v.innerHTML = `<div class="p-cab"><div><h1 class="title-lg">Finanzas</h1><p>Las compras y ventas entran solas. Anota aquí los demás gastos e ingresos.</p></div><div class="flex"><button class="btn primary" data-n="egreso">Anotar gasto</button><button class="btn" data-n="ingreso">Anotar ingreso</button></div></div>
      <div class="flex p-filtros"><div class="chips">${Object.entries(PERIODOS).map(([k, [t]]) => `<button class="chip" data-p="${k}">${t}</button>`).join("")}</div>
        <div class="flex"><input class="input fecha" type="date" id="desde" aria-label="Desde"><span class="muted">a</span><input class="input fecha" type="date" id="hasta" aria-label="Hasta"></div></div><div id="cuerpo"></div>`;
    const cuerpo = $("#cuerpo", v);
    async function pintar() {
      $("#desde", v).value = desde; $("#hasta", v).value = hasta;
      $$("[data-p]", v).forEach((b) => { const si = PERIODOS[b.dataset.p][1] === desde && PERIODOS[b.dataset.p][2] === hasta; b.classList.toggle("active", si); b.setAttribute("aria-pressed", si); });
      const f = await api(`finanzas?desde=${desde}&hasta=${hasta}`);
      const kpi = (t, n, d, c = "") => `<div class="glass p-kpi ${c}"><span>${t}</span><b>${plata(n)}</b><small>${d}</small></div>`;
      cuerpo.innerHTML = `<div class="p-kpis">
          ${kpi("Ganancia del período", f.ganancia, `Ventas ${plata(f.ventas)} − costo ${plata(f.costoVendido)} − gastos ${plata(f.gastos)}${f.otrosIngresos ? ` + otros ${plata(f.otrosIngresos)}` : ""}`, "principal")}
          ${kpi("Vendido", f.ventas, `${f.numVentas} ${f.numVentas === 1 ? "venta" : "ventas"}`)}${kpi("Comprado", f.compras, `${f.numCompras} ${f.numCompras === 1 ? "equipo" : "equipos"}`)}${kpi("Gastos", f.gastos, "Sin contar compras de equipos ni sus repuestos")}</div>
        <div class="p-dosmitad"><section class="glass card"><h2>Compras y ventas por mes</h2>${barras(f.meses)}</section>
          <section class="glass card"><h2>Hoy</h2><dl class="es-datos"><div><dt>Equipos en inventario (${f.numInventario})</dt><dd>${plata(f.inventario)}</dd></div>${Object.entries(f.caja).map(([k, n]) => `<div><dt>${esc(k)}</dt><dd>${plata(n)}</dd></div>`).join("")}<div><dt><b>Total en caja y cuentas</b></dt><dd>${plata(f.totalCaja)}</dd></div></dl><p class="small muted">Según lo anotado en el panel. Para que coincida, anota el dinero con el que empiezas como «Aporte de capital».</p></section></div>
        <section class="glass p-hoja"><div class="flex entre p-tit"><h2>Movimientos</h2><a class="btn sm" href="${PANEL.enlace(`finanzas.csv?desde=${desde}&hasta=${hasta}`)}" download="movimientos.csv">Descargar para Excel</a></div>
          ${f.movimientos.length ? `<table class="p-datos"><thead><tr><th>Fecha</th><th>Categoría</th><th>Descripción</th><th>Medio</th><th class="n">Valor</th><th></th></tr></thead><tbody>${f.movimientos.map((m) => `<tr class="${m.anulado ? "nulo" : ""}"><td>${fecha(m.fecha)}</td><td>${esc(m.categoria)}</td><td>${esc(m.descripcion)}${m.sku && !m.compra_id ? ` · ${esc(m.sku)}` : ""}${m.anulado ? `<br><small>Anulado: ${esc(m.anulado)}</small>` : ""}</td><td>${esc(m.medio)}</td><td class="n">${m.tipo === "egreso" ? "−" : "+"}${plata(m.valor)}</td><td>${m.anulado || m.compra_id || m.venta_id ? "" : `<button class="enlace" data-x="${m.id}">Anular</button>`}</td></tr>`).join("")}</tbody></table>` : '<p class="empty">No hay movimientos en estas fechas.</p>'}</section>`;
      interactuar(cuerpo, f.meses);
    }
    v.addEventListener("click", (e) => {
      const p = e.target.closest("[data-p]"), n = e.target.closest("[data-n]"), x = e.target.closest("[data-x]");
      if (p) { [, desde, hasta] = PERIODOS[p.dataset.p]; hacer(p, pintar); }
      if (n) hacer(n, () => anotar(n.dataset.n, pintar));
      if (x) hacer(x, async () => { const motivo = await preguntar({ titulo: "¿Anular este movimiento?", texto: "Queda a la vista, pero deja de sumar.", campo: "Motivo", boton: "Anular" }); if (motivo) { await api(`movimientos/${x.dataset.x}/anular`, { motivo }); await pintar(); } });
    });
    v.addEventListener("change", (e) => { if (["desde", "hasta"].includes(e.target.id) && e.target.value) { if (e.target.id === "desde") desde = e.target.value; else hasta = e.target.value; hacer(null, pintar); } });
    await pintar();
  }

  async function anotar(tipo, fin) {
    const propios = tipo === "egreso" ? (await api("equipos")).equipos.filter((e) => ["comprado", "publicado", "vendido"].includes(e.estado)) : [];
    const v = abrir(`<h2 class="title-md">Anotar ${tipo === "egreso" ? "gasto" : "ingreso"}</h2><form><div class="campos">${campo("categoria", "Categoría", { opciones: tipo === "egreso" ? PANEL.opciones.egresos : PANEL.opciones.ingresos })}${campo("valor", "Valor", { obligatorio: true, plata: true, max: 15 })}${campo("medio", "Medio de pago", { opciones: PANEL.opciones.medios })}${campo("fecha", "Fecha", { tipo: "date", obligatorio: true, valor: dia() })}</div>
      ${tipo === "egreso" ? `<div id="cual">${campo("equipo_id", "¿Para qué equipo? Se suma a su costo", { opciones: [["", "Ninguno en particular"], ...propios.map((e) => [e.id, `${e.sku} · ${e.nombre}`])] })}</div>` : ""}${campo("descripcion", "Descripción", { max: 200 })}<div class="flex fin"><button class="btn primary">Guardar</button></div></form>`, { ancho: 640 });
    const cual = $("#cual", v), form = $("form", v);
    form.categoria.addEventListener("change", () => { if (cual) cual.hidden = form.categoria.value !== PANEL.opciones.repuestos; });
    form.onsubmit = (e) => { e.preventDefault(); hacer($("button.primary", form), async () => { const d = datosDe(form); await api("movimientos", { ...d, tipo, equipo_id: d.categoria === PANEL.opciones.repuestos && d.equipo_id ? +d.equipo_id : null }); cerrar(); aviso("Guardado"); await fin(); }); };
  }

  // ---------- gráfico ----------
  const SERIES = [["compras", "Compras"], ["ventas", "Ventas"]];
  const nombreMes = (m, o = { month: "short" }) => new Date(m + "-15T12:00").toLocaleDateString(STORE.locale, o).replace(".", "");
  const corto = (n) => (n >= 1e6 ? (n / 1e6).toLocaleString("es-CO", { maximumFractionDigits: 1 }) + " M" : n >= 1e3 ? Math.round(n / 1e3) + " mil" : String(n));
  function barras(meses) {
    const max = Math.max(...meses.flatMap((m) => [m.compras, m.ventas]));
    if (!max) return '<p class="empty">Aquí verás cada mes cuando registres la primera compra o venta.</p>';
    const e = 10 ** Math.floor(Math.log10(max)), paso = [0.25, 0.5, 1, 2.5].map((x) => x * e).find((x) => max / x <= 4) || 2.5 * e, tope = Math.ceil(max / paso) * paso;
    const W = 720, H = 250, L = 62, B = 26, T = 8, ancho = (W - L) / 12, y = (n) => T + (H - T - B) * (1 - n / tope), w = 15;
    const barra = (x, n) => { const a = y(n), h = y(0) - a, r = Math.min(4, h); return n ? `<path d="M${x},${y(0)}V${a + r}q0,${-r} ${r},${-r}h${w - 2 * r}q${r},0 ${r},${r}V${y(0)}Z"/>` : ""; };
    const lineas = Array.from({ length: Math.round(tope / paso) + 1 }, (_, i) => i * paso);
    return `<div class="p-ley">${SERIES.map(([k, t]) => `<span><i class="${k}"></i>${t}</span>`).join("")}</div><div class="p-graf"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Compras y ventas de los últimos 12 meses. Los valores están en la tabla de abajo.">
        ${lineas.map((n) => `<line x1="${L}" x2="${W}" y1="${y(n)}" y2="${y(n)}"/><text x="${L - 8}" y="${y(n) + 4}" text-anchor="end">${corto(n)}</text>`).join("")}
        ${meses.map((m, i) => { const c = L + ancho * (i + 0.5); return `<g data-mes="${i}"><rect class="zona" x="${L + ancho * i}" y="${T}" width="${ancho}" height="${H - T}" rx="8"/><g class="compras">${barra(c - w - 1, m.compras)}</g><g class="ventas">${barra(c + 1, m.ventas)}</g><text x="${c}" y="${H - 6}" text-anchor="middle">${nombreMes(m.mes)}</text></g>`; }).join("")}</svg><div class="p-tip" hidden></div></div>
      <details><summary>Ver en tabla</summary><table class="p-datos"><thead><tr><th>Mes</th><th class="n">Compras</th><th class="n">Ventas</th></tr></thead><tbody>${meses.map((m) => `<tr><td>${nombreMes(m.mes, { month: "long", year: "numeric" })}</td><td class="n">${plata(m.compras)}</td><td class="n">${plata(m.ventas)}</td></tr>`).join("")}</tbody></table></details>`;
  }
  function interactuar(v, meses) {
    const g = $(".p-graf", v); if (!g) return;
    const tip = $(".p-tip", g);
    g.onpointermove = (e) => {
      const z = e.target.closest("[data-mes]"); if (!z) return (tip.hidden = true);
      const m = meses[z.dataset.mes], c = g.getBoundingClientRect(), r = $(".zona", z).getBoundingClientRect();
      tip.innerHTML = `<b>${nombreMes(m.mes, { month: "long", year: "numeric" })}</b>${SERIES.map(([k, t]) => `<span><i class="${k}"></i>${t} <b>${plata(m[k])}</b></span>`).join("")}`;
      tip.hidden = false; tip.style.left = Math.max(0, Math.min(c.width - tip.offsetWidth, r.left - c.left + r.width / 2 - tip.offsetWidth / 2)) + "px";
    };
    g.onpointerleave = () => { tip.hidden = true; };
  }

  PANEL.finanzas = { ver };
})();
