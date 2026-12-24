/* ABC en casa · Administración (SIMULACIÓN)
   - El código de ingreso se "envía" a WhatsApp de forma simulada (se muestra en pantalla).
   - Los datos se guardan en localStorage de este navegador.
   Para la versión real hace falta un servidor (ver README): envío del código por la API de WhatsApp
   y una base de datos compartida para horarios y confirmaciones. */
{
  const cfg = window.ABC || {};
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const KEY = "abc-admin-sim", SES = "abc-admin-sesion";
  const TARIFA = { manana: 25000, noche: 30000 };
  const DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  const pesos = (n) => "$" + Math.round(n).toLocaleString("es-CO");
  const turno = (inicio) => (parseInt(inicio, 10) >= 18 ? "noche" : "manana");
  const valor = (s) => s.horas * TARIFA[turno(s.inicio)];
  const hora12 = (h) => { const [H, M] = h.split(":").map(Number); return `${((H + 11) % 12) + 1}:${String(M).padStart(2, "0")} ${H < 12 ? "a. m." : "p. m."}`; };
  const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }, del(k) { try { localStorage.removeItem(k); } catch {} } };

  // ---- Datos de ejemplo: 5 niños, horarios variados durante la semana ----
  function ejemplo() {
    const ninos = [
      { id: "n1", nombre: "Sofía", edad: "4 años", color: "#50C8F8" },
      { id: "n2", nombre: "Martín", edad: "2 años", color: "#FF8A7A" },
      { id: "n3", nombre: "Valentina", edad: "6 años", color: "#7FD8B6" },
      { id: "n4", nombre: "Samuel", edad: "3 años", color: "#FFC94A" },
      { id: "n5", nombre: "Emma", edad: "1 año", color: "#B59BE0" }
    ];
    const s = (id, nino, dia, inicio, horas) => ({ id, nino, dia, inicio, horas });
    const sesiones = [
      s("s1", "n1", 0, "08:00", 2), s("s2", "n1", 2, "08:00", 2), s("s3", "n1", 4, "08:00", 2),
      s("s4", "n2", 1, "09:00", 1), s("s5", "n2", 3, "09:00", 1), s("s6", "n2", 5, "19:00", 3),
      s("s7", "n3", 0, "19:00", 2), s("s8", "n3", 1, "19:00", 2), s("s9", "n3", 4, "18:00", 4),
      s("s10", "n4", 1, "07:00", 3), s("s11", "n4", 3, "07:00", 3), s("s12", "n4", 4, "20:00", 2),
      s("s13", "n5", 0, "10:00", 1), s("s14", "n5", 2, "10:00", 1), s("s15", "n5", 3, "18:30", 2), s("s16", "n5", 4, "10:00", 1.5)
    ];
    // De lunes a jueves ya se confirmaron casi todas; el viernes y el sábado están pendientes.
    const conf = (sid, horas, nota) => { const x = sesiones.find((q) => q.id === sid); return { id: "c" + sid, sesion: sid, nino: x.nino, dia: x.dia, inicio: x.inicio, horas: horas ?? x.horas, nota: nota || "", fecha: "simulación" }; };
    const confirmaciones = [
      conf("s1", null, "Pintura con esponjas"), conf("s7"), conf("s13"),
      conf("s4"), conf("s8", 2.5, "Los papás llegaron media hora tarde"), conf("s10"),
      conf("s2"), conf("s14"),
      conf("s5"), conf("s11")
    ];
    return { ninos, sesiones, confirmaciones };
  }
  let db = store.get(KEY) || ejemplo();
  const guardar = () => store.set(KEY, db);
  const nino = (id) => db.ninos.find((n) => n.id === id);

  // ---- Ingreso con código "enviado" a WhatsApp ----
  let codigo = null;
  $("#enviar-cod").addEventListener("click", () => {
    codigo = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, "0");
    $("#burbuja").innerHTML = `<small>WhatsApp · ABC en casa (simulación)</small>Hola Mariana, tu código para entrar a la administración es <b>${codigo}</b>. Vence en 10 minutos.`;
    $("#paso2").hidden = false;
    $("#enviar-cod").textContent = "Reenviar código";
    $("#cod").focus();
  });
  $("#f-cod").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!codigo || $("#cod").value.trim() !== codigo) { $("#err-cod").textContent = "El código no coincide. Revisa el mensaje."; return; }
    store.set(SES, { usuario: "Mariana Giraldo" });
    vista();
  });
  $("#salir").addEventListener("click", () => { store.del(SES); codigo = null; $("#paso2").hidden = true; $("#cod").value = ""; vista(); });

  function vista() {
    const dentro = !!store.get(SES);
    $("#v-login").hidden = dentro; $("#v-panel").hidden = !dentro; $("#salir").hidden = !dentro;
    if (dentro) pintar();
  }

  // ---- Pestañas ----
  $$("[data-tab]").forEach((b) => b.addEventListener("click", () => {
    $$("[data-tab]").forEach((x) => x.setAttribute("aria-selected", x === b));
    ["horario", "ganancias", "confirmaciones"].forEach((t) => ($("#t-" + t).hidden = t !== b.dataset.tab));
    // En celulares la tabla queda debajo de los totales: llevar la vista al contenido elegido
    if ($("#tabs-adm").getBoundingClientRect().top > 160) $("#tabs-adm").scrollIntoView({ behavior: "smooth", block: "start" });
  }));

  // ---- Cálculos ----
  function resumen() {
    const filas = db.ninos.map((n) => {
      const ses = db.sesiones.filter((s) => s.nino === n.id);
      const conf = db.confirmaciones.filter((c) => c.nino === n.id);
      const hp = ses.reduce((a, s) => a + s.horas, 0), vp = ses.reduce((a, s) => a + valor(s), 0);
      const hc = conf.reduce((a, c) => a + c.horas, 0), vc = conf.reduce((a, c) => a + valor(c), 0);
      const pendientes = ses.filter((s) => !db.confirmaciones.some((c) => c.sesion === s.id));
      const vpend = pendientes.reduce((a, s) => a + valor(s), 0);
      return { n, sesiones: ses.length, hp, vp, hc, vc, confirmadas: conf.length, vpend };
    });
    const t = filas.reduce((a, f) => ({ sesiones: a.sesiones + f.sesiones, hp: a.hp + f.hp, vp: a.vp + f.vp, hc: a.hc + f.hc, vc: a.vc + f.vc, confirmadas: a.confirmadas + f.confirmadas, vpend: a.vpend + f.vpend }), { sesiones: 0, hp: 0, vp: 0, hc: 0, vc: 0, confirmadas: 0, vpend: 0 });
    return { filas, t };
  }

  // ---- Pintar ----
  function pintar() {
    const { filas, t } = resumen();
    $("#k-ganado").textContent = pesos(t.vc);
    $("#k-prog").textContent = pesos(t.vp);
    $("#k-pend").textContent = pesos(t.vpend);
    $("#k-horas").textContent = `${t.hc} h de ${t.hp} h`;
    $("#tar-m").textContent = pesos(TARIFA.manana); $("#tar-n").textContent = pesos(TARIFA.noche);

    // Horario semanal
    $("#semana").innerHTML = DIAS.map((d, i) => {
      const ses = db.sesiones.filter((s) => s.dia === i).sort((a, b) => a.inicio.localeCompare(b.inicio));
      const horas = ses.reduce((a, s) => a + s.horas, 0);
      return `<div class="dia"><h3>${d}<small>${horas} h</small></h3>${ses.length ? ses.map((s) => {
        const n = nino(s.nino), c = db.confirmaciones.find((x) => x.sesion === s.id), tu = turno(s.inicio);
        return `<div class="ses" style="--k:${esc(n.color)}"><b>${esc(n.nombre)}</b>
          <span class="hrs">${hora12(s.inicio)} · ${s.horas} h</span> <span class="${tu}-chip">${tu === "noche" ? "Noche" : "Mañana"}</span><br>
          ${c ? `<span class="ok-chip">✔ Confirmado ${c.horas !== s.horas ? `(${c.horas} h)` : ""}</span>` : `<span class="pend-chip">Pendiente · ${pesos(valor(s))}</span>`}
          <div class="acc">${c ? `<button data-desconf="${s.id}" style="background:#fff">Deshacer</button>` : `<button data-conf="${s.id}" style="background:var(--carbon);color:#fff">Confirmar</button>`}<button data-borrar="${s.id}" style="background:#fff" aria-label="Quitar sesión">Quitar</button></div></div>`;
      }).join("") : `<p class="vacio">Sin sesiones</p>`}</div>`;
    }).join("");

    // Tabla tipo Excel
    $("#tabla").innerHTML = `<thead><tr><th class="rn"></th><th>Niño / niña</th><th class="n">Sesiones</th><th class="n">Horas programadas</th><th class="n">Valor programado</th><th class="n">Horas confirmadas</th><th class="n">Ganado</th><th class="n">Pendiente</th></tr></thead>
      <tbody>${filas.map((f, i) => `<tr><td class="rn">${i + 1}</td><td class="nom"><span class="col" style="background:${esc(f.n.color)}"></span>${esc(f.n.nombre)}&nbsp;<small style="color:#777">(${esc(f.n.edad)})</small></td>
        <td class="n" data-l="Sesiones confirmadas">${f.confirmadas}/${f.sesiones}</td><td class="n" data-l="Horas programadas">${f.hp}</td><td class="n" data-l="Valor programado">${pesos(f.vp)}</td><td class="n" data-l="Horas confirmadas">${f.hc}</td><td class="n" data-l="Ganado"><b>${pesos(f.vc)}</b></td><td class="n" data-l="Pendiente">${pesos(f.vpend)}</td></tr>`).join("")}</tbody>
      <tfoot><tr><td class="rn" style="background:var(--carbon)"></td><td class="nom">Total semana</td><td class="n" data-l="Sesiones confirmadas">${t.confirmadas}/${t.sesiones}</td><td class="n" data-l="Horas programadas">${t.hp}</td><td class="n" data-l="Valor programado">${pesos(t.vp)}</td><td class="n" data-l="Horas confirmadas">${t.hc}</td><td class="n big" data-l="Ganado">${pesos(t.vc)}</td><td class="n" data-l="Pendiente">${pesos(t.vpend)}</td></tr></tfoot>`;

    // Misma tabla en tarjetas para celulares
    const tarjeta = (titulo, f, color, extra) => `<div class="tn${extra || ""}" style="--k:${esc(color)}"><h4><span>${titulo}</span><span>${pesos(f.vc)}</span></h4><dl>
      <div><dt>Sesiones confirmadas</dt><dd>${f.confirmadas}/${f.sesiones}</dd></div><div><dt>Horas confirmadas</dt><dd>${f.hc} de ${f.hp} h</dd></div>
      <div><dt>Valor programado</dt><dd>${pesos(f.vp)}</dd></div><div><dt>Pendiente</dt><dd>${pesos(f.vpend)}</dd></div></dl></div>`;
    $("#tarjetas").innerHTML = filas.map((f) => tarjeta(`${esc(f.n.nombre)} <small style="font-family:var(--f-texto);font-size:13px;color:#777">(${esc(f.n.edad)})</small>`, f, f.n.color)).join("") + tarjeta("Total semana", t, "#50C8F8", " total");

    // Barras por día
    const porDia = DIAS.map((d, i) => {
      const c = db.confirmaciones.filter((x) => x.dia === i).reduce((a, x) => a + valor(x), 0);
      const p = db.sesiones.filter((s) => s.dia === i && !db.confirmaciones.some((x) => x.sesion === s.id)).reduce((a, s) => a + valor(s), 0);
      return { d, c, p };
    });
    const max = Math.max(1, ...porDia.map((x) => x.c + x.p));
    $("#barras").innerHTML = porDia.map((x) => `<div class="barra"><span>${x.d}</span><div class="pista"><i style="width:${(x.c / max) * 100}%;background:#1a9a5a"></i><i style="width:${(x.p / max) * 100}%;background:#bfe6f6"></i></div><span class="v">${pesos(x.c + x.p)}</span></div>`).join("");

    // Confirmaciones
    $("#lista-conf").innerHTML = db.confirmaciones.length ? db.ninos.map((n) => {
      const cs = db.confirmaciones.filter((c) => c.nino === n.id).sort((a, b) => a.dia - b.dia || a.inicio.localeCompare(b.inicio));
      if (!cs.length) return "";
      const tot = cs.reduce((a, c) => a + valor(c), 0);
      return `<div class="conf-grupo"><h3><span><span class="col" style="display:inline-block;width:12px;height:12px;border-radius:4px;margin-right:8px;background:${esc(n.color)}"></span>${esc(n.nombre)}</span><span>${pesos(tot)}</span></h3>${cs.map((c) => `<div class="conf" style="margin-bottom:8px"><div><b>${DIAS[c.dia]}</b> · ${hora12(c.inicio)} · ${c.horas} h<br><small>${c.nota ? esc(c.nota) + " · " : ""}${esc(c.fecha)}</small></div><span class="v">${pesos(valor(c))}</span></div>`).join("")}</div>`;
    }).join("") + `<div class="totalbox" style="margin-top:18px;display:flex;justify-content:space-between"><span>Total confirmado de la semana</span><span>${pesos(t.vc)}</span></div>` : `<p class="vacio">Aún no hay confirmaciones.</p>`;

    // Botones de cada sesión
    $$("[data-conf]").forEach((b) => b.addEventListener("click", () => abrirConf(b.dataset.conf)));
    $$("[data-desconf]").forEach((b) => b.addEventListener("click", () => { db.confirmaciones = db.confirmaciones.filter((c) => c.sesion !== b.dataset.desconf); guardar(); pintar(); }));
    $$("[data-borrar]").forEach((b) => b.addEventListener("click", () => { const id = b.dataset.borrar; db.sesiones = db.sesiones.filter((s) => s.id !== id); db.confirmaciones = db.confirmaciones.filter((c) => c.sesion !== id); guardar(); pintar(); }));
  }

  // ---- Modales ----
  const opcionesNinos = () => db.ninos.map((n) => `<option value="${n.id}">${esc(n.nombre)} (${esc(n.edad)})</option>`).join("");
  const opcionesDias = () => DIAS.map((d, i) => `<option value="${i}">${d}</option>`).join("");
  let ultimoFoco = null;
  const abrir = (m) => { ultimoFoco = document.activeElement; m.classList.add("abierto"); m.querySelector("select,input").focus(); };
  const cerrar = (m) => { m.classList.remove("abierto"); if (ultimoFoco) ultimoFoco.focus(); };
  $$("[data-cerrar]").forEach((b) => b.addEventListener("click", () => cerrar(b.closest(".modal"))));
  $$(".modal").forEach((m) => m.addEventListener("click", (e) => { if (e.target === m) cerrar(m); }));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") $$(".modal.abierto").forEach(cerrar); });

  let sesionAConfirmar = null;
  function abrirConf(sid) {
    sesionAConfirmar = sid || null;
    $("#c-nino").innerHTML = opcionesNinos(); $("#c-dia").innerHTML = opcionesDias();
    const s = db.sesiones.find((x) => x.id === sid);
    $("#c-nino").value = s ? s.nino : db.ninos[0].id;
    $("#c-dia").value = s ? s.dia : 4;
    $("#c-inicio").value = s ? s.inicio : "08:00";
    $("#c-horas").value = s ? s.horas : 1;
    $("#c-nota").value = "";
    $("#f-conf").hidden = false; $("#c-listo").hidden = true;
    totalConf(); abrir($("#m-conf"));
  }
  const totalConf = () => {
    const h = parseFloat($("#c-horas").value) || 0, ini = $("#c-inicio").value || "08:00";
    $("#c-total").textContent = `${h} h × ${pesos(TARIFA[turno(ini)])} (${turno(ini) === "noche" ? "noche" : "mañana"}) = ${pesos(h * TARIFA[turno(ini)])}`;
  };
  ["#c-horas", "#c-inicio"].forEach((s) => $(s).addEventListener("input", totalConf));
  $("#nueva-conf").addEventListener("click", () => abrirConf(null));

  $("#f-conf").addEventListener("submit", (e) => {
    e.preventDefault();
    const c = { id: "c" + Date.now(), nino: $("#c-nino").value, dia: +$("#c-dia").value, inicio: $("#c-inicio").value, horas: parseFloat($("#c-horas").value), nota: $("#c-nota").value.trim(),
      fecha: "Cargado " + new Date().toLocaleString("es-CO", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) };
    if (!(c.horas > 0)) return;
    // Si no venía de una sesión, se busca una sesión pendiente del mismo niño ese día; si no hay, se crea.
    let sid = sesionAConfirmar || (db.sesiones.find((s) => s.nino === c.nino && s.dia === c.dia && !db.confirmaciones.some((x) => x.sesion === s.id)) || {}).id;
    if (!sid) { sid = "s" + Date.now(); db.sesiones.push({ id: sid, nino: c.nino, dia: c.dia, inicio: c.inicio, horas: c.horas }); }
    c.sesion = sid;
    db.confirmaciones = db.confirmaciones.filter((x) => x.sesion !== sid).concat(c);
    guardar(); pintar();
    const n = nino(c.nino), total = resumen().t.vc;
    const texto = `✅ Servicio confirmado\nNiño/a: ${n.nombre}\nDía: ${DIAS[c.dia]} ${hora12(c.inicio)}\nHoras: ${c.horas}\nValor: ${pesos(valor(c))}${c.nota ? "\nNota: " + c.nota : ""}\nTotal ganado en la semana: ${pesos(total)}`;
    $("#c-burbuja").innerHTML = `<small>Mensaje para WhatsApp</small>${esc(texto).replace(/\n/g, "<br>")}`;
    $("#c-wa").href = `https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(texto)}`;
    $("#f-conf").hidden = true; $("#c-listo").hidden = false; $("#c-wa").focus();
  });

  $("#nueva-ses").addEventListener("click", () => { $("#s-nino").innerHTML = opcionesNinos(); $("#s-dia").innerHTML = opcionesDias(); abrir($("#m-ses")); });
  $("#f-ses").addEventListener("submit", (e) => {
    e.preventDefault();
    db.sesiones.push({ id: "s" + Date.now(), nino: $("#s-nino").value, dia: +$("#s-dia").value, inicio: $("#s-inicio").value, horas: parseFloat($("#s-horas").value) });
    guardar(); pintar(); cerrar($("#m-ses"));
  });

  // ---- Agregar niño ----
  const PALETA = ["#50C8F8", "#FF8A7A", "#7FD8B6", "#FFC94A", "#B59BE0", "#F7A8C8", "#8FD3E8", "#C9B48A"];
  $("#nuevo-nino").addEventListener("click", () => {
    $("#n-dia").innerHTML = `<option value="">Sin sesión por ahora</option>` + opcionesDias();
    $("#f-nino").reset(); abrir($("#m-nino"));
  });
  $("#f-nino").addEventListener("submit", (e) => {
    e.preventDefault();
    const nombre = $("#n-nombre").value.trim(), edad = $("#n-edad").value.trim();
    if (!nombre) return;
    const id = "n" + Date.now();
    db.ninos.push({ id, nombre, edad, color: PALETA[db.ninos.length % PALETA.length] });
    if ($("#n-dia").value !== "") {
      const horas = parseFloat($("#n-horas").value);
      if (horas > 0) db.sesiones.push({ id: "s" + Date.now(), nino: id, dia: +$("#n-dia").value, inicio: $("#n-inicio").value || "08:00", horas });
    }
    guardar(); pintar(); cerrar($("#m-nino"));
  });

  // ---- Exportar ----
  const filasExport = () => {
    const { filas, t } = resumen();
    const cab = ["Niño/niña", "Sesiones", "Horas programadas", "Valor programado", "Horas confirmadas", "Ganado", "Pendiente"];
    const rows = filas.map((f) => [f.n.nombre, f.sesiones, f.hp, f.vp, f.hc, f.vc, f.vpend]);
    rows.push(["Total semana", t.sesiones, t.hp, t.vp, t.hc, t.vc, t.vpend]);
    return [cab, ...rows];
  };
  $("#copiar").addEventListener("click", () => {
    const tsv = filasExport().map((r) => r.join("\t")).join("\n");
    navigator.clipboard.writeText(tsv).then(() => ($("#msg-tabla").textContent = "Copiada. Pégala en Excel."), () => ($("#msg-tabla").textContent = "No se pudo copiar en este navegador."));
  });
  $("#descargar").addEventListener("click", () => {
    const csv = "﻿" + filasExport().map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(";")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = "ganancias-semana-abc-en-casa.csv"; a.click();
    $("#msg-tabla").textContent = "Si la descarga no empieza, usa “Copiar tabla para Excel”.";
  });

  $("#reiniciar").addEventListener("click", () => { db = ejemplo(); guardar(); pintar(); });

  vista();
}
