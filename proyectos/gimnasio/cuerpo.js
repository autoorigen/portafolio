'use strict';
// Cuerpo de frente y de espalda. Cada músculo es una pieza que se puede tocar.
// Se dibuja la mitad derecha (el centro es x = 0) y se refleja la otra.
const ZONAS = {
  pecho: 'Pecho', hombros: 'Hombros', biceps: 'Bíceps', triceps: 'Tríceps', antebrazo: 'Antebrazo',
  abdomen: 'Abdomen', oblicuos: 'Oblicuos', espalda: 'Espalda', trapecio: 'Trapecio', lumbar: 'Espalda baja',
  cuadriceps: 'Cuádriceps', aductores: 'Aductores', gluteo: 'Glúteo', femoral: 'Femoral', pantorrilla: 'Pantorrilla',
};
const ZONAS_ATRAS = ['espalda', 'trapecio', 'lumbar', 'gluteo', 'femoral', 'pantorrilla', 'triceps'];

const SILUETA = `<path d="M0,10 C12,10 18,20 17,34 C17,46 11,58 0,61 Z"/><path d="M16,32 C20,30 20,42 16,44 Z"/>
  <path d="M0,54 L11,54 C11,70 18,76 34,80 C50,83 59,94 58,112 L47,124 C46,142 41,158 36,172 C33,184 35,194 39,206 C42,216 43,224 43,234 L0,234 Z"/>
  <path d="M46,86 C62,90 68,104 68,122 C73,136 77,148 77,159 C85,172 90,190 90,211 L79,215 C71,199 62,184 58,166 C53,152 48,138 45,118 Z"/>
  <path d="M79,213 L90,210 C96,218 99,230 95,242 C92,249 86,248 83,240 L79,229 C77,223 77,218 79,213 Z"/>
  <path d="M1,218 L42,212 C50,238 50,268 44,296 C41,306 41,314 43,322 C48,340 46,362 39,384 C36,396 36,404 37,412 L44,424 C44,429 25,430 21,425 L22,404 C20,384 14,362 16,340 C17,326 16,314 14,304 C8,280 3,250 1,218 Z"/>`;
const PIEZAS = {
  frente: {
    trapecio: ['M11,63 C12,74 20,79 34,81 L15,85 C9,80 9,71 11,63 Z'],
    hombros: ['M37,83 C52,83 63,93 65,110 C65,119 62,126 58,129 C54,120 46,108 39,99 C34,93 33,86 37,83 Z'],
    pecho: ['M1.5,90 C12,84 26,83 34,88 C38,98 47,108 50,117 C46,130 31,138 17,135 C7,133 2,127 1.5,118 Z'],
    biceps: ['M51,121 C55,126 59,130 63,131 C69,139 71,149 69,159 C64,162 59,157 57,151 C52,141 50,131 51,121 Z'],
    triceps: ['M64,124 C70,132 75,146 75,157 L71,158 C72,146 69,135 63,130 Z'],
    antebrazo: ['M60,162 C65,166 71,163 75,160 C83,174 87,190 87,207 L80,210 C73,196 63,180 60,162 Z'],
    oblicuos: ['M44,131 C44,146 40,158 35,170 C32,180 33,190 38,204 C30,202 24,195 23,186 L23,147 C31,143 39,139 44,131 Z'],
    abdomen: ['M2,139 L15,139 Q21,140 21,146 Q21,152 15,153 L2,153 Z', 'M2,155 L16,155 Q21,156 21,162 Q21,168 16,169 L2,169 Z', 'M2,171 L16,171 Q21,172 21,178 Q21,185 16,186 L2,186 Z', 'M2,188 L18,188 C21,196 20,204 12,214 L2,220 Z'],
    aductores: ['M3,224 L17,226 C12,244 12,262 11,282 C6,264 3,244 3,224 Z'],
    cuadriceps: ['M20,225 C31,234 36,258 32,286 C30,298 25,301 22,297 C15,276 13,246 20,225 Z', 'M37,218 C48,240 48,272 41,297 C38,305 34,303 33,297 C38,270 37,244 28,226 Z', 'M14,264 C17,278 21,291 24,302 C21,312 15,309 13,299 C11,287 11,275 14,264 Z'],
    pantorrilla: ['M36,324 C46,340 44,360 37,382 C32,366 31,344 32,326 Z', 'M20,326 C16,342 20,362 26,378 C29,360 28,340 26,327 Z'],
  },
  atras: {
    trapecio: ['M1,60 L10,60 C11,73 21,79 36,82 C30,92 19,104 11,126 L1,150 Z'],
    hombros: ['M38,83 C53,83 63,93 65,110 C65,119 62,125 58,128 C54,118 46,107 38,98 C34,92 34,86 38,83 Z'],
    espalda: ['M33,91 C42,99 47,108 47,119 C37,123 25,121 15,118 C20,107 27,99 33,91 Z', 'M13,121 C24,125 38,126 46,122 C47,142 39,160 27,172 C16,167 6,158 3,150 Z'],
    lumbar: ['M2,156 C10,164 19,171 24,177 C21,184 21,192 22,198 L2,206 Z'],
    oblicuos: ['M44,144 C42,158 37,168 34,176 C33,186 35,194 37,202 C29,198 25,188 27,177 C35,168 40,158 44,144 Z'],
    triceps: ['M59,130 C68,128 74,144 75,157 L68,160 C66,148 62,138 59,130 Z', 'M50,122 C57,130 63,145 65,160 C58,160 54,149 51,139 Z'],
    antebrazo: ['M60,164 C65,167 71,165 75,161 C83,174 87,190 87,207 L80,210 C73,196 63,181 60,164 Z'],
    gluteo: ['M2,210 C14,196 33,195 41,209 C48,227 41,243 27,245 C12,247 3,241 2,233 Z'],
    femoral: ['M25,249 C33,249 41,245 45,238 C48,262 44,284 39,304 C32,300 28,280 25,249 Z', 'M5,245 C12,249 18,250 22,250 C25,272 27,290 27,305 C20,304 14,296 12,286 C8,270 6,258 5,245 Z'],
    pantorrilla: ['M30,322 C42,326 48,342 44,360 C40,370 34,369 32,361 Z', 'M28,322 C18,326 14,342 18,361 C22,371 28,369 30,361 Z', 'M23,372 L38,370 C36,382 34,392 34,402 L27,402 Z'],
  },
};
let nCuerpo = 0;
function dibujarCuerpo(lado, activas = [], tocable = true) {
  const n = `c${nCuerpo++}`, enc = (z) => activas.includes(z);
  const mitad = (espejo) => `<g${espejo ? ' transform="scale(-1,1)"' : ''}><g fill="url(#${n}b)">${SILUETA}</g>
    ${Object.entries(PIEZAS[lado]).map(([z, ps]) => `<g class="musculo${enc(z) ? ' encendido' : ''}"${tocable ? ` data-a="zona" data-v="${z}"` : ''}>${ps.map((d) => `${enc(z) ? `<path class="halo" d="${d}"/>` : ''}<path d="${d}" fill="url(#${n}${enc(z) ? 'e' : 'm'})" stroke="${enc(z) ? '#bfeaff' : '#0b0b0d'}" stroke-width="${enc(z) ? .7 : 1}"/><path d="${d}" fill="url(#${n}${['abdomen', 'cuadriceps', 'femoral', 'biceps', 'triceps', 'pantorrilla', 'antebrazo', 'lumbar'].includes(z) ? 'v' : 'h'})"/>`).join('')}</g>`).join('')}</g>`;
  const fibra = (id, giro, c) => `<pattern id="${n}${id}" width="2.6" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(${giro})"><path d="M1,0V9" stroke="${c}" stroke-width=".5" opacity=".34"/></pattern>`;
  return `<svg class="cuerpo" viewBox="-104 4 208 428" role="img" aria-label="Cuerpo de ${lado === 'frente' ? 'frente' : 'espalda'}"><defs>
    <linearGradient id="${n}b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#55555b"/><stop offset=".6" stop-color="#3a3a3f"/><stop offset="1" stop-color="#1d1d20"/></linearGradient>
    <linearGradient id="${n}m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a3a3aa"/><stop offset=".5" stop-color="#6e6e75"/><stop offset="1" stop-color="#36363b"/></linearGradient>
    <radialGradient id="${n}e" cx=".42" cy=".4" r=".75"><stop offset="0" stop-color="#d9f3ff"/><stop offset=".4" stop-color="#58bdf8"/><stop offset="1" stop-color="#1465b4"/></radialGradient>
    ${fibra('v', 6, '#000')}${fibra('h', 66, '#000')}</defs>${mitad(false)}${mitad(true)}
    ${lado === 'frente' ? '<g fill="none" stroke="#17171a" stroke-width="1.1" stroke-linecap="round" opacity=".75"><path d="M-10,33 q4,-3 7,0 M3,33 q4,-3 7,0 M0,34 v8 l-2,2 M-5,51 q5,2.5 10,0"/><path d="M24,308 q6,5 12,0 M-24,308 q-6,5 -12,0"/></g><path d="M-17,30 C-18,14 -10,9 0,9 C10,9 18,14 17,30 C14,20 8,17 0,17 C-8,17 -14,20 -17,30 Z" fill="#1b1b1e"/>' : '<path d="M-17,38 C-19,16 -10,9 0,9 C10,9 19,16 17,38 C12,50 -12,50 -17,38 Z" fill="#1b1b1e"/>'}</svg>`;
}
