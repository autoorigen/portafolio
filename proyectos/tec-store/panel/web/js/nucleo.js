// Piezas comunes: servidor, formato, avisos y ventanas
window.PANEL = (function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const plata = (n) => (n < 0 ? "−" : "") + fmt(Math.abs(n)).replace(/\s/g, "");
  const dia = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const fecha = (iso, o = { day: "numeric", month: "short", year: "numeric" }) => new Date(iso.length === 10 ? iso + "T12:00" : iso).toLocaleString(STORE.locale, o);
  const SIGNO = { ok: "✓", warn: "!", bad: "✕" };
  const ESTADOS = { revision: ["En revisión", "warn"], comprado: ["En inventario", ""], publicado: ["En la página", "ok"], vendido: ["Vendido", "gris"], descartado: ["No comprado", "gris"] };
  const estado = (e) => `<span class="badge ${ESTADOS[e][1]}">${ESTADOS[e][0]}</span>`;

  let alSalir = () => {};
  const cuandoSalga = (f) => { alSalir = f; };

  // Habla con el programa local (panel/servidor.py). La demo de la página lo cambia por web/js/demo/demo.js.
  async function servidor(ruta, cuerpo) {
    let r;
    const archivo = cuerpo instanceof Blob;
    try {
      r = await fetch("/api/" + ruta, {
        method: cuerpo ? "POST" : "GET",
        headers: { "X-Panel": "1", ...(cuerpo && { "Content-Type": archivo ? "application/octet-stream" : "application/json" }) },
        body: cuerpo && (archivo ? cuerpo : JSON.stringify(cuerpo)),
      });
    } catch { throw new Error("El programa del panel se cerró. Ábrelo de nuevo y recarga esta página."); }
    const d = await r.json().catch(() => ({ mensaje: "Respuesta no válida del panel." }));
    if (d.salir) alSalir();
    if (!r.ok) throw new Error(d.mensaje || "No se pudo completar.");
    return d;
  }
  const api = (ruta, cuerpo) => PANEL.pedir(ruta, cuerpo);

  function aviso(t) {
    const e = $("#toast");
    e.textContent = t; e.classList.add("show");
    clearTimeout(e._h); e._h = setTimeout(() => e.classList.remove("show"), Math.max(2600, t.length * 60));
  }

  // Ejecuta algo desde un botón: lo bloquea mientras tanto y muestra el error si falla
  async function hacer(boton, f) {
    if (boton?.disabled) return;
    if (boton) boton.disabled = true;
    try { return await f(); }
    catch (e) { aviso(e.message); }
    finally { if (boton?.isConnected) boton.disabled = false; }
  }

  // ---------- ventanas ----------
  const modal = $("#modal"), caja = $("#modalBox");
  let alCerrar = null, volver = null;
  function abrir(html, { ancho = 760, cerrar } = {}) {
    if (!modal.classList.contains("open")) volver = document.activeElement;
    alCerrar = cerrar || null;
    caja.style.maxWidth = ancho + "px";
    caja.innerHTML = `<button class="btn icon sm modal-close" aria-label="Cerrar">✕</button><div class="ventana">${html}</div>`;
    modal.classList.add("open"); caja.scrollTop = 0; document.body.style.overflow = "hidden";
    caja.focus();
    return caja.lastElementChild;
  }
  function cerrar() {
    if (!modal.classList.contains("open")) return;
    modal.classList.remove("open"); document.body.style.overflow = "";
    const f = alCerrar; alCerrar = null; if (f) f();
    if (volver?.isConnected) volver.focus();
  }
  caja.addEventListener("click", (e) => e.target.closest(".modal-close") && cerrar());
  addEventListener("keydown", (e) => {
    if (!modal.classList.contains("open")) return;
    if (e.key === "Escape") return cerrar();
    if (e.key !== "Tab") return;
    const f = $$("button, a[href], input, textarea, [tabindex='0']", caja).filter((x) => !x.disabled && x.offsetParent && x.tabIndex >= 0);
    if (!f.length) return;
    if (e.shiftKey && (document.activeElement === f[0] || document.activeElement === caja)) { e.preventDefault(); f.at(-1).focus(); }
    else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
  });

  // Pregunta con texto opcional; devuelve null si se cancela
  const preguntar = ({ titulo, texto = "", campo, boton = "Continuar" }) => new Promise((ok) => {
    let r = null;
    const v = abrir(`<h2 class="title-md">${esc(titulo)}</h2><p>${esc(texto)}</p>
      <form>${campo ? `<label class="campo"><span>${esc(campo)}</span><input class="input" name="v" required maxlength="200"></label>` : ""}
      <div class="flex fin"><button class="btn primary">${esc(boton)}</button><button type="button" class="btn" data-no>Cancelar</button></div></form>`, { ancho: 520, cerrar: () => ok(r) });
    $("form", v).onsubmit = (e) => { e.preventDefault(); r = campo ? e.target.v.value : true; cerrar(); };
    $("[data-no]", v).onclick = cerrar;
  });

  // ---------- formularios ----------
  const campo = (nombre, texto, o = {}) => `<label class="campo ${o.clase || ""}"><span>${texto}${o.obligatorio ? ' <i title="Obligatorio">*</i>' : ""}</span>${
    o.opciones ? `<select class="input" name="${nombre}">${o.opciones.map((x) => { const [v, t] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(v)}" ${String(o.valor ?? "") === String(v) ? "selected" : ""}>${esc(t)}</option>`; }).join("")}</select>`
    : o.largo ? `<textarea class="input" name="${nombre}" maxlength="${o.max || 400}" placeholder="${esc(o.ayuda)}">${esc(o.valor)}</textarea>`
    : `<input class="input" name="${nombre}" type="${o.tipo || "text"}" value="${esc(o.valor)}" ${o.obligatorio ? "required" : ""} ${o.plata ? 'inputmode="numeric" data-plata' : ""} ${o.modo ? `inputmode="${o.modo}"` : ""} ${o.max ? `maxlength="${o.max}"` : ""} placeholder="${esc(o.ayuda)}" autocomplete="${o.auto || "off"}">`}</label>`;
  const numero = (t) => { const n = String(t).replace(/\D/g, ""); return n ? +n : null; };
  const datosDe = (form) => Object.fromEntries($$("input[name], select[name], textarea[name]", form).map((x) => [x.name, x.type === "checkbox" ? x.checked : "plata" in x.dataset ? numero(x.value) : x.value.trim()]));
  const conPuntos = (n) => (n == null || n === "" ? "" : Number(n).toLocaleString("es-CO"));
  document.addEventListener("input", (e) => {
    if (!("plata" in (e.target.dataset || {}))) return;
    const t = e.target, cola = t.value.slice(t.selectionEnd).replace(/\D/g, "").length;
    t.value = conPuntos(numero(t.value));
    let i = t.value.length; for (let q = cola; q > 0 && i > 0; i--) if (/\d/.test(t.value[i - 1])) q--;
    t.setSelectionRange(i, i);
  });

  return {
    $, $$, esc, plata, dia, fecha, SIGNO, ESTADOS, estado, cuandoSalga, api, aviso, hacer, abrir, cerrar, preguntar, campo, numero, datosDe, conPuntos,
    demo: false, pedir: servidor, enlace: (ruta) => "/api/" + ruta, opciones: window.PANEL_TEXTOS,
  };
})();
