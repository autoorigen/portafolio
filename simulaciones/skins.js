// Skins de Copiloto. Colores y agujas tomados de la app real (android/…/tema/Skin*.kt)
const SKINS = {
  neon:{n:'Retro neón digital', d:'Cuadrícula, luces cian y magenta', bien:'#00f090', aviso:'#ffc23d', mal:'#ff5470', acento:'#ff5fe0', linea:'#00e5ff', sec:t => t},
  ninja:{n:'Origami ninja', d:'Papel japonés, tinta negra y rojo; agujas de katana', bien:'#39702c', aviso:'#8f5500', mal:'#b3170f', acento:'#c2301c', linea:'#c2301c', sec:t => '◆ ' + t,
    esfera:'<circle cx="60" cy="60" r="55" fill="#fcf8ee"/><path d="M33 108A55 55 0 1 1 82 110" fill="none" stroke="#16120e" stroke-width="3.6"/><path d="M82 110A55 55 0 0 1 46 113" fill="none" stroke="#16120e" stroke-width="1.4"/>',
    aguja:'<path d="M55 57.8L23 58.2L17 61L55 62Z" style="fill:#c2301c"/><rect x="55" y="58.2" width="16" height="3.6" style="fill:#16120e"/>',
    eje:'<path d="M60 51.500L62.200 57.800L68.500 60L62.200 62.200L60 68.500L57.800 62.200L51.500 60L57.800 57.800Z" transform="rotate(22 60 60)" fill="#16120e"/><circle cx="60" cy="60" r="1.500" fill="#fcf8ee"/>',
    deco:'<svg viewBox="0 0 110 84"><circle cx="66" cy="40" r="33" fill="#c2301c"/><g transform="translate(68 50) scale(.36)"><path d="M-10 5L35-75L30 12Z" fill="#fffbf0"/><path d="M35-75L48-8L30 12Z" fill="#cdbe9c"/><path d="M28 12L92-28L40 24Z" fill="#f3e9d2"/><path d="M-18 10L-72-34L-10 24Z" fill="#e2d4b4"/><path d="M-72-34L-92-20L-62-25Z" fill="#16120e"/><path d="M-20 8L42 10L8 40Z" fill="#fffbf0"/><path d="M8 40L42 10L10 14Z" fill="#d9caa8"/><path d="M-16 9L-48-82L22 10Z" fill="#16120e"/><path d="M-48-82L4-20L22 10Z" fill="#3a3128"/></g></svg>'},
  metal:{n:'Metalúrgica', d:'Acero, fibra de carbono, plata, oro y cobre', bien:'#7bd389', aviso:'#ffb52e', mal:'#ff7a70', acento:'#d98a5b', linea:'#e3b955', sec:t => '⬢ ' + t,
    esfera:'<circle cx="60" cy="60" r="58" fill="url(#cromo)"/><circle cx="60" cy="60" r="53.500" fill="url(#cobre)"/><circle cx="60" cy="60" r="51.500" fill="url(#carbono)"/><circle cx="60" cy="60" r="51.500" fill="url(#bisel)"/>',
    aguja:'<path d="M71 60L67 57.700L60 57.200L20 60Z" style="fill:#a9751f"/><path d="M71 60L67 62.300L60 62.800L20 60Z" style="fill:#ffe08a"/>',
    eje:'<circle cx="60" cy="60" r="6" fill="#5a5f65"/><circle cx="60" cy="59.600" r="4.800" fill="#dde1e5"/><circle cx="60" cy="60.500" r="3.200" fill="#8d9298"/>'},
  glass:{n:'Glasses Colors', d:'Botones de vidrio y cristal con reflejos de colores', bien:'#4fe3ac', aviso:'#ffb84d', mal:'#ff7688', acento:'#ff9466', linea:'#7fb4ff', sec:t => '◈ ' + t,
    esfera:'<circle cx="60" cy="60" r="55" fill="url(#lente)"/><circle cx="60" cy="60" r="55" fill="none" stroke="url(#tornasol)" stroke-width="4" opacity=".4"/><circle cx="60" cy="60" r="57" fill="none" stroke="url(#tornasol)"/><circle cx="60" cy="60" r="53" fill="none" stroke="url(#tornasol)"/><path d="M11 47A51 51 0 0 1 109 47Q60 18 11 47Z" fill="url(#reflejo)"/>',
    aguja:'<path d="M68 60L60 57.300L20 60Z" style="fill:#ff8a4c"/><path d="M68 60L60 62.700L20 60Z" style="fill:#ffd9c7"/>',
    eje:'<circle cx="60" cy="60" r="5.500" fill="#2a2d47"/><circle cx="60" cy="60" r="3.900" fill="#7fe6ff" opacity=".82"/><circle cx="58.700" cy="58.600" r="1.400" fill="#fff"/>',
    deco:`<svg viewBox="0 0 110 84"><g fill="none" transform="translate(66 42)">${[-35, 25, 85].map(g => `<g transform="rotate(${g}) scale(1 .52)"><circle r="29" stroke="#080912" stroke-width="10" opacity=".7"/><circle r="29" stroke="url(#tornasol)" stroke-width="10" opacity=".43"/><circle r="33.500" stroke="url(#tornasol)" stroke-width="1.400"/><circle r="24.500" stroke="url(#tornasol)" stroke-width="1.400"/></g>`).join('')}</g></svg>`}
};
// Materiales que comparten las esferas
const MATERIALES = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="cromo" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f7f9fb"/><stop offset=".2" stop-color="#7b8087"/><stop offset=".4" stop-color="#e4e8eb"/><stop offset=".6" stop-color="#4a4e54"/><stop offset=".8" stop-color="#cdd2d6"/><stop offset="1" stop-color="#6a6f75"/></linearGradient>
<linearGradient id="cobre" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f0ae80"/><stop offset="1" stop-color="#7a3f1d"/></linearGradient>
<pattern id="carbono" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#111214"/><path d="M0 0H3V3H0ZM3 3H6V6H3Z" fill="#2c2f33"/></pattern>
<radialGradient id="bisel"><stop stop-opacity=".3"/><stop offset=".78" stop-opacity=".2"/><stop offset="1" stop-opacity=".8"/></radialGradient>
<linearGradient id="tornasol" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ff8a4c"/><stop offset=".2" stop-color="#ff62ae"/><stop offset=".4" stop-color="#a06bff"/><stop offset=".6" stop-color="#4c8dff"/><stop offset=".8" stop-color="#7fe6ff"/><stop offset="1" stop-color="#ff62ae"/></linearGradient>
<radialGradient id="lente" cy=".65" r=".65"><stop stop-color="#2a2550" stop-opacity=".7"/><stop offset=".6" stop-color="#0b0c18" stop-opacity=".6"/><stop offset="1" stop-color="#05050a" stop-opacity=".75"/></radialGradient>
<linearGradient id="reflejo" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity=".02"/></linearGradient>
</defs></svg>`;
// El mismo manómetro de base.js con esfera, aguja y eje de la skin. pon() lo mueve igual.
function manoSkin(m, k) {
  if (!k.esfera) return mano(m);
  const g = v => Math.max(0, Math.min(240, (v - m.min) / (m.max - m.min) * 240));
  return `<button class="mano" data-a="graf" data-v="${m.id}" aria-label="${m.n}, ver gráfica"><svg viewBox="0 0 120 120">${k.esfera}<path d="${arco(45, 0, 240)}" class="pi"/><path d="${arco(45, g(m.ok[0]), g(m.ok[1]))}" class="ok"/>${[...Array(9)].map((_, i) => `<path d="M${P2(60, 60, 39, i * 30)}L${P2(60, 60, i % 2 ? 36.5 : 34, i * 30)}" class="ra"/>`).join('')}<g class="ag" id="ag-${m.id}">${k.aguja}</g>${k.eje}<text x="60" y="86" text-anchor="middle" class="va" id="va-${m.id}">--</text><text x="60" y="98" text-anchor="middle" class="un">${m.u}</text></svg><span>${m.n}</span></button>`;
}
