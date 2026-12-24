// Ilustraciones SVG de productos (marcadores visuales propios)
window.ART = {
  caseArt(color = "#7b61ff", style = "silicona") {
    const clear = style === "transparente";
    const fill = clear ? "rgba(220,230,255,.35)" : color;
    const edge = style === "antigolpes" ? `<rect x="14" y="10" width="112" height="230" rx="28" fill="none" stroke="${colorUtil.darken(color, .3)}" stroke-width="10" opacity=".9"/><circle cx="22" cy="18" r="9" fill="${colorUtil.darken(color, .35)}"/><circle cx="118" cy="18" r="9" fill="${colorUtil.darken(color, .35)}"/><circle cx="22" cy="232" r="9" fill="${colorUtil.darken(color, .35)}"/><circle cx="118" cy="232" r="9" fill="${colorUtil.darken(color, .35)}"/>` : "";
    const leather = style === "cuero" ? `<rect x="14" y="10" width="112" height="230" rx="26" fill="url(#lth)" opacity=".35"/>` : "";
    return `<svg viewBox="0 0 140 250" xmlns="http://www.w3.org/2000/svg"><defs>
      <linearGradient id="cs" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <pattern id="lth" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1" fill="#000"/></pattern></defs>
      <rect x="10" y="6" width="120" height="238" rx="32" fill="${fill}" stroke="${clear ? "rgba(120,130,180,.6)" : colorUtil.darken(color, .15)}" stroke-width="2"/>
      ${leather}${edge}
      <rect x="22" y="20" width="58" height="62" rx="18" fill="${clear ? "rgba(255,255,255,.4)" : colorUtil.darken(color, .2)}"/>
      <circle cx="40" cy="38" r="10" fill="#14151b"/><circle cx="62" cy="64" r="10" fill="#14151b"/>
      <circle cx="70" cy="150" r="34" fill="none" stroke="${clear ? "rgba(120,130,200,.5)" : "rgba(255,255,255,.18)"}" stroke-width="5"/>
      <rect x="10" y="6" width="120" height="238" rx="32" fill="url(#cs)"/></svg>`;
  },
  glassArt() {
    return `<svg viewBox="0 0 140 250" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="ga" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c9d6ff" stop-opacity=".9"/><stop offset=".5" stop-color="#ffffff" stop-opacity=".35"/><stop offset="1" stop-color="#b8a6ff" stop-opacity=".8"/></linearGradient></defs>
      <rect x="24" y="14" width="110" height="228" rx="26" fill="#1a1c24" opacity=".2"/>
      <rect x="10" y="6" width="112" height="232" rx="26" fill="url(#ga)" stroke="#fff" stroke-width="2"/>
      <rect x="46" y="16" width="40" height="10" rx="5" fill="rgba(30,30,50,.35)"/>
      <path d="M20 60 L60 20 M20 110 L110 20" stroke="#fff" stroke-width="5" opacity=".7" stroke-linecap="round"/></svg>`;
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
      <rect x="45" y="20" width="70" height="130" rx="16" fill="#1a1c24"/><rect x="51" y="26" width="58" height="118" rx="11" fill="url(#wr2)"/>
      <path d="M105 40 a22 22 0 0 0 -28 28 l-40 40 a8 8 0 0 0 11 11 l40 -40 a22 22 0 0 0 28 -28 l-12 12 -10 -2 -2 -10z" fill="url(#wr)" stroke="#6b7285" stroke-width="1.5"/></svg>`;
  },
};
