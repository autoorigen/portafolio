// Ingreso y navegación del panel
(function () {
  const { $, $$, api, esc, hacer, campo, aviso, cerrar, cuandoSalga } = PANEL;
  const { equipos, documentos, finanzas, ajustes } = PANEL;

  const app = $("#app");
  const SECCIONES = { equipos: ["Equipos", equipos.lista], finanzas: ["Finanzas", finanzas.ver], documentos: ["Documentos", documentos.lista], ajustes: ["Ajustes", ajustes.ver] };
  const marca = `<span class="logo-mark">T</span><span class="chrome-text">${esc(STORE.name)}</span>`;
  let dentro = false, turno = 0;

  // ---------- ingreso ----------
  function ingreso(s) {
    dentro = false; cerrar();
    app.innerHTML = `<main class="entrada"><div class="glass card entrada-caja">
      <div class="logo">${marca}</div>
      <h1 class="title-md">Panel administrativo</h1>
      ${PANEL.demo ? PANEL.demo.franja : ""}
      <form id="pedir"><p>${PANEL.demo ? "Así se verá el ingreso. En esta demo el código aparece aquí mismo; en el panel real llega a WhatsApp." : s.nuevo ? "Es la primera vez que se abre. El número que escribas será el del administrador." : "Escribe tu número y te enviamos un código de 6 dígitos."}</p>
        ${s.nuevo ? campo("nombre", "Tu nombre", { obligatorio: true, max: 60, auto: "name" }) : ""}
        ${campo("telefono", "Tu número de WhatsApp", { obligatorio: true, tipo: "tel", ayuda: "300 123 4567", auto: "tel", valor: PANEL.demo ? PANEL.demo.telefono : "" })}
        <button class="btn primary ancho">${s.modo === "whatsapp" ? "Enviar código por WhatsApp" : "Pedir código"}</button></form>
      <form id="entrar" hidden><p id="donde"></p>
        <label class="campo"><span>Código de 6 dígitos</span><input class="input codigo" name="codigo" inputmode="numeric" autocomplete="one-time-code" maxlength="7" required></label>
        <button class="btn primary ancho">Entrar</button><button type="button" class="enlace" id="otro">Pedir otro código</button></form>
      <p class="es-error" id="error" role="alert" hidden></p>
      ${PANEL.demo ? '<a class="enlace p-volver" href="index.html">← Volver a la tienda</a>' : ""}
    </div></main>`;
    const pedir = $("#pedir"), entrar = $("#entrar"), error = $("#error");
    const intentar = async (boton, f) => { error.hidden = true; boton.disabled = true; try { await f(); } catch (e) { error.textContent = e.message; error.hidden = false; } boton.disabled = false; };
    pedir.onsubmit = (e) => { e.preventDefault(); intentar($("button", pedir), async () => {
      const r = await api("codigo", { telefono: pedir.telefono.value });
      pedir.hidden = true; entrar.hidden = false;
      if (PANEL.demo) $("#donde").innerHTML = PANEL.demo.mensaje(r.codigo);
      else $("#donde").textContent = r.modo === "whatsapp" ? "Si el número está autorizado, el código llega a su WhatsApp. Vence en 5 minutos." : "Mira el código en la ventana de terminal donde abriste el panel. Vence en 5 minutos.";
      entrar.codigo.value = ""; entrar.codigo.focus();
    }); };
    entrar.onsubmit = (e) => { e.preventDefault(); intentar($("button", entrar), async () => {
      await api("entrar", { telefono: pedir.telefono.value, codigo: entrar.codigo.value, nombre: pedir.nombre?.value });
      iniciar();
    }); };
    entrar.codigo.oninput = () => { if (entrar.codigo.value.replace(/\D/g, "").length === 6) entrar.requestSubmit(); };
    $("#otro").onclick = () => { entrar.hidden = true; pedir.hidden = false; error.hidden = true; };
    $("input", pedir).focus();
  }

  // ---------- armazón ----------
  function armazon(nombre) {
    app.innerHTML = `<header class="site-header container"><nav class="nav glass" aria-label="Secciones">
        <a class="logo" href="#/equipos">${marca}</a>
        <div class="p-menu">${Object.entries(SECCIONES).map(([k, [t]]) => `<a href="#/${k}" data-sec="${k}">${t}</a>`).join("")}</div>
        <div class="flex" style="gap:10px"><span class="small muted p-yo">${esc(nombre)}</span><button class="btn sm" id="salir">Salir</button></div>
      </nav></header>${PANEL.demo ? `<div class="container">${PANEL.demo.barra}</div>` : ""}<main class="container p-main" id="vista"></main>`;
    $("#salir").onclick = (e) => hacer(e.target, async () => { await equipos.soltar(); await api("salir", {}); iniciar(); });
  }

  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-reiniciar]")) hacer(null, async () => { await equipos.soltar(); await api("reiniciar", {}); location.hash = "#/equipos"; navegar(); aviso("Demo reiniciada"); });
  });

  async function navegar() {
    if (!dentro) return;
    const [sec, id] = location.hash.slice(2).split("/"), k = SECCIONES[sec] ? sec : "equipos", mio = ++turno;
    await equipos.soltar();
    $$("[data-sec]").forEach((a) => { const si = a.dataset.sec === k; a.classList.toggle("active", si); si ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
    // Cada vista pinta en su propio contenedor: si la persona ya cambió de sección, lo que llegue tarde no se muestra.
    const nuevo = document.createElement("div");
    try { await (k === "equipos" && id ? equipos.detalle(nuevo, +id) : SECCIONES[k][1](nuevo)); }
    catch (e) { nuevo.innerHTML = `<div class="glass empty">${esc(e.message)} <a class="btn sm" href="#/equipos">Volver a Equipos</a></div>`; }
    if (mio !== turno || !dentro) return;
    $("#vista").replaceChildren(nuevo); scrollTo({ top: 0, behavior: "instant" });
  }

  async function iniciar() {
    let s;
    try { s = await api("sesion"); }
    catch (e) { app.innerHTML = `<main class="entrada"><div class="glass card entrada-caja"><p>${esc(e.message)}</p></div></main>`; return; }
    if (!s.dentro) return ingreso(s);
    dentro = true; armazon(s.nombre); navegar();
  }
  addEventListener("hashchange", () => { cerrar(); navegar(); });
  cuandoSalga(async () => { if (dentro) { dentro = false; ingreso(await api("sesion")); aviso("Tu sesión terminó. Entra de nuevo."); } });
  iniciar();
})();
