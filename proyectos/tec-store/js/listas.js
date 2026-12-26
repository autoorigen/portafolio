// =========================================================
// Listas desplegables con el estilo de la página
// Mejora todos los <select class="input">, también los que se crean después.
// El <select> original sigue guardando el valor: .value, "change" y los formularios no cambian.
// =========================================================
(function () {
  const CHECK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>`;
  let open = null, uid = 0;

  const nameOf = (sel) => sel.getAttribute("aria-label")
    || (sel.labels && sel.labels[0] && sel.labels[0].textContent)
    || (sel.closest(".opt-group") && sel.closest(".opt-group").querySelector("label") || {}).textContent
    || "Lista";
  const textOf = (sel) => (sel.options[sel.selectedIndex] || {}).text || "";

  function enhance(sel) {
    if (sel.multiple || sel.closest(".sel")) return;
    const box = document.createElement("span"), btn = document.createElement("button");
    box.className = "sel";
    if (sel.style.width) box.style.width = sel.style.width;
    btn.type = "button"; btn.className = "sel-btn";
    btn.setAttribute("role", "combobox");
    btn.setAttribute("aria-haspopup", "listbox");
    btn.setAttribute("aria-expanded", "false");
    sel.before(box); box.append(sel, btn);
    sel.tabIndex = -1; sel.setAttribute("aria-hidden", "true");
    const label = () => btn.setAttribute("aria-label", `${nameOf(sel).trim()}: ${textOf(sel)}`);
    label();
    btn.addEventListener("focus", label);
    sel.addEventListener("change", label);
    // Tocar la etiqueta enfoca el <select>: se pasa el foco al botón
    sel.addEventListener("focus", () => btn.focus());
    btn.addEventListener("click", () => (open && open.sel === sel ? close() : show(sel, btn)));
    btn.addEventListener("keydown", (e) => onKey(e, sel, btn));
    btn.addEventListener("blur", () => { if (open && open.sel === sel) close(); });
  }

  function show(sel, btn) {
    close();
    if (sel.disabled || !sel.options.length) return;
    const list = document.createElement("div"), id = "lista" + ++uid;
    list.className = "sel-list"; list.id = id;
    list.setAttribute("role", "listbox");
    list.setAttribute("aria-label", nameOf(sel).trim());
    [...sel.options].forEach((o, i) => {
      const it = document.createElement("div");
      it.className = "sel-opt"; it.id = `${id}-${i}`; it.dataset.i = i;
      it.setAttribute("role", "option");
      it.setAttribute("aria-selected", i === sel.selectedIndex);
      if (o.disabled) it.setAttribute("aria-disabled", "true");
      it.innerHTML = `<span></span>${CHECK}`;
      it.firstChild.textContent = o.text;
      list.append(it);
    });
    // Sin esto el botón perdería el foco antes de recibir el clic
    list.addEventListener("mousedown", (e) => e.preventDefault());
    list.addEventListener("click", (e) => { const it = e.target.closest(".sel-opt"); if (it) pick(+it.dataset.i); });
    list.addEventListener("pointermove", (e) => { const it = e.target.closest(".sel-opt"); if (it && e.pointerType === "mouse") mark(+it.dataset.i, false); });
    document.body.append(list);
    open = { sel, btn, list, i: -1, typed: "", at: 0 };
    btn.setAttribute("aria-expanded", "true");
    btn.setAttribute("aria-controls", id);
    btn.parentNode.classList.add("open");
    btn.focus({ preventScroll: true });
    btn.scrollIntoView({ block: "nearest", behavior: "instant" }); // al abrir con el teclado puede estar fuera de la vista
    place();
    if (!open) return;
    mark(Math.max(0, sel.selectedIndex), true);
    requestAnimationFrame(() => list.classList.add("in"));
  }

  function close() {
    if (!open) return;
    const { btn, list } = open;
    open = null;
    btn.setAttribute("aria-expanded", "false");
    btn.removeAttribute("aria-controls");
    btn.removeAttribute("aria-activedescendant");
    btn.parentNode.classList.remove("open");
    list.classList.remove("in");
    setTimeout(() => list.remove(), 180);
  }

  function pick(i) {
    const { sel } = open, o = sel.options[i];
    if (!o || o.disabled) return;
    const changed = i !== sel.selectedIndex;
    close();
    if (!changed) return;
    sel.selectedIndex = i;
    sel.dispatchEvent(new Event("input", { bubbles: true }));
    sel.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function mark(i, scroll) {
    const { list, btn } = open, it = list.children[i];
    if (!it) return;
    if (list.children[open.i]) list.children[open.i].classList.remove("on");
    open.i = i;
    it.classList.add("on");
    btn.setAttribute("aria-activedescendant", it.id);
    if (!scroll) return;
    if (it.offsetTop < list.scrollTop + 8) list.scrollTop = it.offsetTop - 8;
    else if (it.offsetTop + it.offsetHeight > list.scrollTop + list.clientHeight - 8) list.scrollTop = it.offsetTop + it.offsetHeight - list.clientHeight + 8;
  }

  // Debajo del campo, o encima si abajo no cabe
  function place() {
    const { btn, list } = open, r = btn.getBoundingClientRect(), vw = document.documentElement.clientWidth, vh = window.innerHeight;
    if (r.bottom < 0 || r.top > vh || !btn.isConnected) return close();
    list.style.minWidth = r.width + "px";
    const below = vh - r.bottom - 20, above = r.top - 20, up = below < Math.min(240, list.scrollHeight) && above > below;
    list.style.maxHeight = Math.min(336, up ? above : below) + "px";
    list.classList.toggle("up", up);
    list.style.left = Math.max(12, Math.min(r.left, vw - list.offsetWidth - 12)) + "px";
    list.style.top = (up ? r.top - 8 - list.offsetHeight : r.bottom + 8) + "px";
  }

  // Siguiente opción disponible en la dirección d
  function step(from, d) {
    const o = open.sel.options;
    let i = from;
    while (o[i] && o[i].disabled) i += d;
    if (o[i]) mark(i, true);
  }

  function onKey(e, sel, btn) {
    const k = e.key, letter = k.length === 1 && k !== " " && !e.ctrlKey && !e.metaKey && !e.altKey;
    if (!open || open.sel !== sel) {
      if (k === "ArrowDown" || k === "ArrowUp" || letter) { e.preventDefault(); show(sel, btn); if (!letter || !open) return; }
      else return; // Enter y espacio ya abren con el clic del botón
    }
    const last = sel.options.length - 1;
    if (k === "ArrowDown") step(Math.min(last, open.i + 1), 1);
    else if (k === "ArrowUp") step(Math.max(0, open.i - 1), -1);
    else if (k === "Home") step(0, 1);
    else if (k === "End") step(last, -1);
    else if (k === "Enter" || k === " ") pick(open.i);
    else if (k === "Escape") { e.stopPropagation(); close(); }
    else if (letter) {
      const now = Date.now();
      open.typed = (now - open.at < 800 ? open.typed : "") + k.toLowerCase();
      open.at = now;
      const i = [...sel.options].findIndex((o) => !o.disabled && o.text.toLowerCase().startsWith(open.typed));
      if (i >= 0) mark(i, true);
    } else return;
    e.preventDefault();
  }

  window.addEventListener("scroll", (e) => { if (open && e.target !== open.list) place(); }, true);
  window.addEventListener("resize", () => open && place());
  // En iPhone tocar fuera no siempre quita el foco del botón
  document.addEventListener("pointerdown", (e) => { if (open && !open.list.contains(e.target) && !open.btn.contains(e.target)) close(); }, true);

  const scan = (root) => root.querySelectorAll("select.input").forEach(enhance);
  scan(document);
  new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => {
    if (n.nodeType !== 1) return;
    if (n.matches("select.input")) enhance(n); else scan(n);
  }))).observe(document.body, { childList: true, subtree: true });
})();
