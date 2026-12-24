/* ABC en casa · Área de familias
   Venta por WhatsApp + código manual. Los códigos válidos están en js/codigos.js (solo su hash SHA-256).
   Importante: al ser una web sin servidor, esto es una barrera sencilla, no una protección fuerte:
   alguien con conocimientos técnicos podría ver las actividades en el código. Ver README. */
(function () {
  const cfg = window.ABC || {};
  const codigos = window.ABC_CODIGOS || [];
  const $ = (s) => document.querySelector(s);
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const KEY = "abc-acceso";

  const ACTIVIDADES = [
    { t: "Pintura con esponjas", edad: "1–3 años", min: 20, aprende: "Motricidad fina y colores", mat: "Esponja, témperas, papel" },
    { t: "Caza de formas en casa", edad: "3–6 años", min: 25, aprende: "Figuras geométricas y observación", mat: "Papel y lápiz" },
    { t: "Bolsa sensorial", edad: "0–2 años", min: 15, aprende: "Exploración táctil y visual", mat: "Bolsa zip, gel, botones" },
    { t: "Cuento con títeres de calcetín", edad: "2–6 años", min: 30, aprende: "Lenguaje y emociones", mat: "Calcetines, marcadores" },
    { t: "Germinador de frijoles", edad: "3–6 años", min: 20, aprende: "Ciencia y paciencia", mat: "Frasco, algodón, frijoles" },
    { t: "Circuito de cojines", edad: "1–4 años", min: 20, aprende: "Equilibrio y coordinación", mat: "Cojines y cinta" }
  ];

  const normalizar = (c) => c.trim().toUpperCase().replace(/\s+/g, "");
  async function sha256(texto) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  const hoy = () => new Date().toISOString().slice(0, 10);
  const leer = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
  const guardar = (d) => localStorage.setItem(KEY, JSON.stringify(d));

  // Compra por WhatsApp
  const params = new URLSearchParams(location.search);
  const pedido = params.get("plan");
  const waLink = (t) => `https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(t)}`;
  $("#comprar-wa").innerHTML = (cfg.planes || []).map((p) => `
    <a class="btn ${p.id === pedido ? "btn-primario" : "btn-borde"}" style="justify-content:space-between" target="_blank" rel="noopener"
       href="${waLink(`Hola ABC en casa, quiero comprar el ${p.nombre} (${p.precio} ${p.periodo}).`)}">
       <span>${esc(p.nombre)}</span><span>${esc(p.precio)} ${esc(p.periodo)}</span></a>`).join("");
  const elegido = (cfg.planes || []).find((p) => p.id === pedido);
  if (elegido) { const el = $("#plan-elegido"); el.hidden = false; el.innerHTML = `Elegiste el <b>${esc(elegido.nombre)}</b>. Pídelo por WhatsApp abajo y entra con tu código.`; }

  // Ingreso con código
  $("#f-codigo").addEventListener("submit", async (e) => {
    e.preventDefault();
    const err = $("#err-codigo"); err.textContent = "";
    const codigo = normalizar($("#codigo").value);
    if (!codigo) { err.textContent = "Escribe tu código."; return; }
    const h = await sha256(codigo);
    const c = codigos.find((x) => x.hash === h);
    if (!c) { err.textContent = "Código no válido. Revisa el mensaje de WhatsApp o escríbenos."; return; }
    if (c.vence && c.vence < hoy()) { err.textContent = "Este código ya venció. Escríbenos para renovar tu plan."; return; }
    const prev = leer();
    guardar({ hash: h, plan: c.plan, vence: c.vence, hechas: prev && prev.hash === h ? prev.hechas : [] });
    pintar();
  });

  $("#salir").addEventListener("click", () => { localStorage.removeItem(KEY); pintar(); });

  function pintar() {
    let s = leer();
    const valido = s && codigos.some((x) => x.hash === s.hash) && !(s.vence && s.vence < hoy());
    if (s && !valido) { localStorage.removeItem(KEY); s = null; }
    $("#vista-login").hidden = !!s;
    $("#vista-panel").hidden = !s;
    if (!s) return;
    const plan = (cfg.planes || []).find((p) => p.id === s.plan) || { nombre: s.plan };
    $("#nombre-usuario").textContent = "familia";
    $("#plan-activo").textContent = plan.nombre;
    $("#vence").textContent = s.vence ? new Date(s.vence + "T12:00").toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" }) : "—";
    $("#progreso").textContent = `${s.hechas.length} de ${ACTIVIDADES.length}`;
    $("#actividades").innerHTML = ACTIVIDADES.map((a, i) => {
      const hecha = s.hechas.includes(i);
      return `<article class="card actividad${hecha ? " hecha" : ""}">
        <span class="chip">${esc(a.edad)} · ${a.min} min</span>
        <h3>${esc(a.t)}</h3>
        <p class="meta"><b>Aprende:</b> ${esc(a.aprende)}<br><b>Materiales:</b> ${esc(a.mat)}</p>
        <button class="btn ${hecha ? "btn-borde" : "btn-oscuro"} btn-sm" data-hecha="${i}">${hecha ? "✔ Hecha" : "Marcar como hecha"}</button>
      </article>`;
    }).join("");
    document.querySelectorAll("[data-hecha]").forEach((b) => b.addEventListener("click", () => {
      const i = +b.dataset.hecha;
      s.hechas = s.hechas.includes(i) ? s.hechas.filter((x) => x !== i) : [...s.hechas, i];
      guardar(s); pintar();
    }));
  }
  pintar();
})();
