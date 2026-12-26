// Datos del negocio, personas autorizadas, WhatsApp y respaldos
(function () {
  const { $, api, esc, fecha, hacer, aviso, preguntar, campo, datosDe } = PANEL;

  async function ver(v) {
    const a = await api("ajustes"), n = a.negocio, w = a.whatsapp, otra = () => dispatchEvent(new Event("hashchange"));
    const enDemo = (titulo, texto) => `<section class="glass card"><h2>${titulo}</h2><p>${texto}</p></section>`;
    const whatsapp = PANEL.demo ? enDemo("Código por WhatsApp", "En el panel real aquí se conecta la cuenta de Meta para que el código llegue a WhatsApp.") : `<section class="glass card"><h2>Código por WhatsApp</h2><p><span class="badge ${w.activo ? "ok" : "warn"}">${w.activo ? "Activo" : "Sin activar"}</span> ${w.activo ? "El código llega al WhatsApp de cada persona autorizada." : "Por ahora el código aparece en la ventana de terminal. Para que llegue a WhatsApp necesitas una cuenta de WhatsApp Business Platform en Meta y una plantilla de autenticación aprobada."}</p>
        <form id="wa"><div class="campos">${campo("numero_id", "Identificador del número", { valor: w.numero_id, obligatorio: true, modo: "numeric", max: 30 })}${campo("token", "Token permanente", { tipo: "password", ayuda: w.conToken ? "Guardado. Déjalo vacío para no cambiarlo" : "", max: 600, auto: "new-password" })}${campo("plantilla", "Nombre de la plantilla", { valor: w.plantilla || "codigo_panel", obligatorio: true, max: 100 })}${campo("idioma", "Idioma de la plantilla", { valor: w.idioma || "es", obligatorio: true, max: 10 })}</div><div class="flex fin"><button class="btn primary">Enviarme un código de prueba</button>${w.activo ? '<button type="button" class="btn" id="apagar">Volver a la terminal</button>' : ""}</div></form>
        <p class="small muted">Los pasos en Meta están en panel/LEEME.md.</p></section>`;
    const respaldo = PANEL.demo ? enDemo("Respaldo", "En el panel real los datos quedan en el computador de la tienda y aquí se hace la copia de seguridad.") : `<section class="glass card"><h2>Respaldo</h2><p>Todo está solo en este computador, en <code>${esc(a.carpeta)}</code>. Haz un respaldo cada semana y cópialo a una memoria USB: lleva datos personales, así que guárdala bien.</p><button class="btn primary" id="respaldo">Crear respaldo</button><p class="small" id="donde" role="status"></p></section>`;
    v.innerHTML = `<div class="p-cab"><div><h1 class="title-lg">Ajustes</h1></div></div><div class="p-dosmitad">
      <section class="glass card"><h2>Datos del negocio</h2><p>Salen en contratos y comprobantes.</p><form id="negocio"><div class="campos">${campo("razon", "Nombre o razón social", { valor: n.razon, obligatorio: true, max: 120 })}${campo("nit", "NIT o cédula", { valor: n.nit, obligatorio: true, max: 30 })}${campo("representante", "Representante", { valor: n.representante, max: 100 })}${campo("docRepresentante", "Documento del representante", { valor: n.docRepresentante, ayuda: "cédula n.º …", max: 60 })}${campo("direccion", "Dirección", { valor: n.direccion, obligatorio: true, max: 120 })}${campo("ciudad", "Ciudad", { valor: n.ciudad, obligatorio: true, max: 60 })}${campo("telefono", "Teléfono", { valor: n.telefono, tipo: "tel", max: 25 })}${campo("correo", "Correo", { valor: n.correo, tipo: "email", max: 100 })}</div><div class="flex fin"><button class="btn primary">Guardar</button></div></form></section>
      ${whatsapp}
      <section class="glass card"><h2>Personas autorizadas</h2>${a.usuarios.map((u) => `<div class="p-doc"><span><b>${esc(u.nombre)}</b> <span class="muted">+${esc(u.telefono)}</span></span>${u.id === a.yo ? '<span class="small muted">Tú</span>' : `<button class="enlace" data-quitar="${u.id}">Quitar</button>`}</div>`).join("")}
        <form id="persona"><div class="campos">${campo("nombre", "Nombre", { obligatorio: true, max: 60 })}${campo("telefono", "WhatsApp", { obligatorio: true, tipo: "tel", max: 25 })}</div><div class="flex fin"><button class="btn">Autorizar</button></div></form></section>
      ${respaldo}
      </div><section class="glass p-hoja"><div class="p-tit"><h2>Actividad</h2></div><table class="p-datos"><tbody>${a.registro.map((r) => `<tr><td>${fecha(r.fecha, { dateStyle: "medium", timeStyle: "short" })}</td><td>${esc(r.usuario)}</td><td>${esc(r.accion)}</td></tr>`).join("")}</tbody></table></section>`;
    const enviar = (id, f) => { const form = $(id, v); if (form) form.onsubmit = (e) => { e.preventDefault(); hacer($("button", e.target), () => f(datosDe(e.target))); }; };
    enviar("#negocio", async (d) => { await api("negocio", d); aviso("Guardado"); });
    enviar("#persona", async (d) => { await api("usuarios", d); otra(); });
    enviar("#wa", async (d) => {
      await api("whatsapp/probar", d);
      const codigo = await preguntar({ titulo: "Te enviamos un código por WhatsApp", texto: "Escríbelo para confirmar que llega. Solo entonces se activa.", campo: "Código de 6 dígitos", boton: "Activar" });
      if (codigo) { await api("whatsapp/activar", { codigo }); aviso("WhatsApp activado"); otra(); }
    });
    const ap = $("#apagar", v); if (ap) ap.onclick = () => hacer(ap, async () => { await api("whatsapp/apagar", {}); otra(); });
    if (!PANEL.demo) $("#respaldo", v).onclick = (e) => hacer(e.target, async () => { $("#donde", v).textContent = "Listo: " + (await api("respaldo", {})).archivo; });
    v.addEventListener("click", (e) => { const q = e.target.closest("[data-quitar]"); if (q) hacer(q, async () => { if (await preguntar({ titulo: "¿Quitar el acceso?", texto: "Sale del panel de inmediato.", boton: "Quitar" })) { await api(`usuarios/${q.dataset.quitar}/quitar`, {}); otra(); } }); });
  }

  PANEL.ajustes = { ver };
})();
