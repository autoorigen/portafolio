// Imágenes propias de productos. Las que llevan un iPhone usan el modelo 3D (js/iphone3d.js)
window.ART = {
  // Funda puesta sobre el modelo 3D del equipo: por el corte se ven sus cámaras reales
  caseArt(color = "#7b61ff", style = "silicona", m = modelById("17-pro")) {
    const id = "c" + (this._n = (this._n || 0) + 1), P = phoneParts(m), clear = style === "transparente", rugged = style === "antigolpes", leather = style === "cuero";
    const { darken, lighten } = colorUtil, wall = rugged ? 3 : 1.7, f = P.flash;
    const cut = (off, attrs) => `<path d="${P.bump(off)}" ${attrs}/>${f ? `<circle cx="${f.x}" cy="${f.y}" r="${f.r + off * P.k}" ${attrs}/>` : ""}`;
    const corner = (x, y) => `<g transform="translate(${x} ${y}) scale(${x < 100 ? 1 : -1} ${y < 200 ? 1 : -1})"><path d="M0,52 C0,18 18,0 52,0" fill="none" stroke="${darken(color, .38)}" stroke-width="13" stroke-linecap="round"/><path d="M-3,50 C-3,16 16,-3 50,-3" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1.6" stroke-linecap="round"/></g>`;
    const skin = clear
      ? `<path d="${P.body(wall)}" fill="#eef3ff" fill-opacity=".10"/><circle cx="100" cy="222" r="53" fill="none" stroke="#fff" stroke-opacity=".62" stroke-width="7"/><rect x="96.5" y="290" width="7" height="34" rx="3.5" fill="#fff" fill-opacity=".62"/>`
      : `<path d="${P.body(wall)}" fill="url(#b${id})"/>${leather ? `<path d="${P.body(wall)}" filter="url(#t${id})" fill="#000"/><path d="${P.body(-1.4)}" fill="none" stroke="${lighten(color, .35)}" stroke-width="1.1" stroke-dasharray="5 3.4" opacity=".8"/>` : ""}
         ${rugged ? `<path d="${P.body(-3)}" fill="${darken(color, .16)}" fill-opacity=".55" stroke="${darken(color, .4)}" stroke-width="1.4"/>${[0, 1, 2, 3].map((i) => `<path d="M62,${318 + i * 13} h76" stroke="${darken(color, .4)}" stroke-width="4" stroke-linecap="round"/>`).join("")}${corner(3, 7)}${corner(197, 7)}${corner(3, 403)}${corner(197, 403)}` : ""}`;
    return `<svg viewBox="-10 -8 220 426" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Funda para ${m.name}"><defs>
      <linearGradient id="b${id}" x1=".15" y1="0" x2=".55" y2="1"><stop offset="0" stop-color="${lighten(color, .16)}"/><stop offset=".45" stop-color="${color}"/><stop offset="1" stop-color="${darken(color, .24)}"/></linearGradient>
      <linearGradient id="e${id}" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".045" stop-color="#fff" stop-opacity=".06"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset=".95" stop-color="#000" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".34"/></linearGradient>
      <linearGradient id="s${id}" x1="0" y1="0" x2="1" y2=".8"><stop offset=".12" stop-color="#fff" stop-opacity="${clear ? .34 : .14}"/><stop offset=".34" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="#fff" stop-opacity="0"/><stop offset=".72" stop-color="#fff" stop-opacity="${clear ? .2 : .05}"/><stop offset=".8" stop-color="#fff" stop-opacity="0"/></linearGradient>
      ${leather ? `<filter id="t${id}"><feTurbulence type="fractalNoise" baseFrequency=".32" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1.5 -.62"/><feComposite in2="SourceGraphic" operator="in"/></filter>` : ""}
      <filter id="d${id}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.4"/></filter>
      <mask id="m${id}" maskUnits="userSpaceOnUse" x="-20" y="-20" width="240" height="450"><rect x="-20" y="-20" width="240" height="450" fill="#fff"/>${cut(1.1, 'fill="#000"')}</mask></defs>
      ${P.image("back", clear ? Math.min(1, m.colors.length - 1) : 0)}
      <g mask="url(#m${id})">${skin}<path d="${P.body(wall)}" fill="url(#e${id})"/><path d="${P.body(wall)}" fill="url(#s${id})"/><path d="${P.body(wall - .25)}" fill="none" stroke="#fff" stroke-opacity="${clear ? .75 : .22}" stroke-width="1.3"/></g>
      ${cut(1.1, `fill="none" stroke="${clear ? "#fff" : darken(color, .45)}" stroke-opacity="${clear ? .8 : .9}" stroke-width="2"`)}${cut(1.7, `fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="1"`)}</svg>`;
  },
  // Vidrio templado levantado sobre la pantalla
  glassArt(m = modelById("17-pro")) {
    const P = phoneParts(m);
    return `<svg viewBox="-4 -26 250 440" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Vidrio protector"><defs><linearGradient id="ga" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".62"/><stop offset=".3" stop-color="#dfe8ff" stop-opacity=".16"/><stop offset=".6" stop-color="#fff" stop-opacity=".1"/><stop offset=".72" stop-color="#fff" stop-opacity=".42"/><stop offset=".8" stop-color="#d9d0ff" stop-opacity=".14"/><stop offset="1" stop-color="#b8a6ff" stop-opacity=".4"/></linearGradient><filter id="gs" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter></defs>
      ${P.image("front", 0)}
      <path d="${P.body(-2)}" transform="translate(20 -4)" fill="#0a0b20" opacity=".3" filter="url(#gs)"/>
      <g transform="translate(36 -18)"><path d="${P.body(-1.2)}" fill="url(#ga)" stroke="#fff" stroke-opacity=".95" stroke-width="2"/><path d="${P.body(-1.8)}" fill="none" stroke="#8fb4ff" stroke-opacity=".5" stroke-width="1"/></g></svg>`;
  },
  speakerArt(color = "#2e3b55", kind = "portable") {
    if (kind === "tower") return `<svg viewBox="0 0 160 220" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="sp${color.slice(1)}" x1="0" x2="1"><stop offset="0" stop-color="${colorUtil.darken(color, .3)}"/><stop offset=".5" stop-color="${color}"/><stop offset="1" stop-color="${colorUtil.darken(color, .35)}"/></linearGradient></defs>
      <rect x="35" y="10" width="90" height="200" rx="22" fill="url(#sp${color.slice(1)})"/>
      <circle cx="80" cy="70" r="30" fill="#0f1016" stroke="#7b61ff" stroke-width="3"/><circle cx="80" cy="70" r="12" fill="#2a2c38"/>
      <circle cx="80" cy="150" r="38" fill="#0f1016" stroke="#3d8bff" stroke-width="3"/><circle cx="80" cy="150" r="15" fill="#2a2c38"/>
      <rect x="45" y="22" width="70" height="4" rx="2" fill="url(#rgb)" opacity=".9"/>
      <linearGradient id="rgb"><stop offset="0" stop-color="#8f7bff"/><stop offset=".5" stop-color="#5fd4ff"/><stop offset="1" stop-color="#e6a8ff"/></linearGradient></svg>`;
    if (kind === "mini") return `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="mn${color.slice(1)}" cx=".35" cy=".3"><stop offset="0" stop-color="${colorUtil.lighten(color, .35)}"/><stop offset="1" stop-color="${colorUtil.darken(color, .25)}"/></radialGradient><pattern id="mesh" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1" fill="rgba(0,0,0,.25)"/></pattern></defs>
      <circle cx="80" cy="84" r="62" fill="url(#mn${color.slice(1)})"/><circle cx="80" cy="84" r="62" fill="url(#mesh)"/>
      <ellipse cx="80" cy="34" rx="34" ry="8" fill="${colorUtil.lighten(color, .4)}"/></svg>`;
    return `<svg viewBox="0 0 220 130" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="pt${color.slice(1)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${colorUtil.lighten(color, .25)}"/><stop offset="1" stop-color="${colorUtil.darken(color, .25)}"/></linearGradient><pattern id="mesh2" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1" fill="rgba(0,0,0,.25)"/></pattern></defs>
      <rect x="20" y="25" width="180" height="80" rx="40" fill="url(#pt${color.slice(1)})"/><rect x="20" y="25" width="180" height="80" rx="40" fill="url(#mesh2)"/>
      <circle cx="20" cy="65" r="26" fill="${colorUtil.darken(color, .35)}"/><circle cx="20" cy="65" r="14" fill="${colorUtil.darken(color, .55)}"/>
      <circle cx="200" cy="65" r="26" fill="${colorUtil.darken(color, .35)}"/><circle cx="200" cy="65" r="14" fill="${colorUtil.darken(color, .55)}"/>
      <rect x="80" y="20" width="60" height="10" rx="5" fill="${colorUtil.darken(color, .4)}"/></svg>`;
  },
  pocketCamArt(color = "#1d1f27") {
    return `<svg viewBox="0 0 120 240" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="pc" x1="0" x2="1"><stop offset="0" stop-color="#0d0e13"/><stop offset=".5" stop-color="${color}"/><stop offset="1" stop-color="#0b0c10"/></linearGradient></defs>
      <rect x="34" y="90" width="52" height="142" rx="20" fill="url(#pc)"/>
      <rect x="42" y="110" width="36" height="46" rx="6" fill="#2b3a66"/><rect x="42" y="110" width="36" height="46" rx="6" fill="url(#scr)" opacity=".8"/>
      <linearGradient id="scr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8f7bff"/><stop offset="1" stop-color="#5fd4ff"/></linearGradient>
      <circle cx="60" cy="182" r="7" fill="#c03040"/><circle cx="60" cy="206" r="5" fill="#3a3c48"/>
      <rect x="50" y="62" width="20" height="34" rx="6" fill="#20222b"/>
      <rect x="28" y="16" width="64" height="54" rx="22" fill="url(#pc)"/>
      <circle cx="60" cy="43" r="18" fill="#08090d" stroke="#3a3d4a" stroke-width="3"/><circle cx="60" cy="43" r="9" fill="#2a2d6a"/><circle cx="55" cy="38" r="3" fill="#fff" opacity=".6"/></svg>`;
  },
  laptopArt() {
    return `<svg viewBox="0 0 220 140" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="lp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8f7bff"/><stop offset=".5" stop-color="#4f8fff"/><stop offset="1" stop-color="#7fe6ff"/></linearGradient></defs>
      <rect x="40" y="10" width="140" height="94" rx="8" fill="#22252f"/><rect x="46" y="16" width="128" height="82" rx="4" fill="url(#lp)"/>
      <path d="M20 108 h180 l-10 16 h-160z" fill="#c9ced8"/><rect x="92" y="108" width="36" height="5" rx="2.5" fill="#9aa0ad"/></svg>`;
  },
  wrenchArt() {
    return `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="wr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9ecf2"/><stop offset=".5" stop-color="#9aa0ad"/><stop offset="1" stop-color="#e2e5ec"/></linearGradient><linearGradient id="wr2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8f7bff"/><stop offset="1" stop-color="#3d8bff"/></linearGradient></defs>
      <g transform="translate(45 8) scale(.351)">${phoneParts(modelById("17-pro")).image("front", 2)}</g>
      <path d="M105 40 a22 22 0 0 0 -28 28 l-40 40 a8 8 0 0 0 11 11 l40 -40 a22 22 0 0 0 28 -28 l-12 12 -10 -2 -2 -10z" fill="url(#wr)" stroke="#6b7285" stroke-width="1.5"/></svg>`;
  },
};
