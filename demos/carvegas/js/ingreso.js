/* Ingreso animado: un carro llega por la Calle 38 Sur, pasa por recepción, recorre el local y se parquea en reversa. */
{
  const iniciar = () => {
    const L = window.Local; if (!L) return; const { T, local, autos } = L, V = (x, z) => new T.Vector3(x, 0, z), Y = .093;
    const COLORES = [0xc9ccd0, 0x20242a, 0x7a0f0c, 0x1d3f6e, 0xe6e7e8, 0x4a4f55], TIPOS = ['hatch', 'sedan', 'suv'], BX = { lubricacion: -8.2, mecanica: -3.7 }, NOMBRE = { lubricacion: 'Lubricación', mecanica: 'Mecánica' };
    const pista = p => { const c = new T.CurvePath(); for (const s of p) c.add(s.length === 2 ? new T.LineCurve3(...s) : new T.QuadraticBezierCurve3(...s)); return { c, l: c.getLength() }; };
    const calle = pista([[V(-21.5, 15.6), V(.4, 15.6)], [V(.4, 15.6), V(2.9, 15.6), V(2.9, 13.1)], [V(2.9, 13.1), V(2.9, 5.4)]]);
    const pasillo = b => pista([[V(2.9, 5.4), V(2.9, 2)], [V(2.9, 2), V(2.9, -.2), V(.7, -.2)], [V(.7, -.2), V(b - 2.3, -.2)]]);
    const reversa = b => pista([[V(b - 2.3, -.2), V(b - 1.9, -.2)], [V(b - 1.9, -.2), V(b, -.2), V(b, -2.3)], [V(b, -2.3), V(b, -5.2)]]);
    const salida = b => pista([[V(b, -5.2), V(b, -2.3)], [V(b, -2.3), V(b, -.2), V(b + 2.1, -.2)], [V(b + 2.1, -.2), V(.7, -.2)], [V(.7, -.2), V(2.9, -.2), V(2.9, 2)], [V(2.9, 2), V(2.9, 13.1)], [V(2.9, 13.1), V(2.9, 15.6), V(5.4, 15.6)], [V(5.4, 15.6), V(21.5, 15.6)]]);
    const en = { lubricacion: null, mecanica: null }; let n = 0, cola = [], paso = null, pausa = false, estado = '';
    const pista0 = { lubricacion: [pasillo(BX.lubricacion), reversa(BX.lubricacion), salida(BX.lubricacion)], mecanica: [pasillo(BX.mecanica), reversa(BX.mecanica), salida(BX.mecanica)] };
    function nuevo() { const g = L.auto(COLORES[n % COLORES.length], TIPOS[n++ % 3]); local.add(g); return g; }
    const limpiar = g => local.remove(g);
    const p = new T.Vector3(), t = new T.Vector3();
    function ubicar(g, pi, s, atras) { const u = Math.min(1, Math.max(0, s / pi.l)); pi.c.getPoint(u, p); pi.c.getTangent(u, t); g.position.set(p.x, p.z > 12.4 ? -.2 : p.z > 11.8 ? Y - (p.z - 11.8) / .6 * .3 : Y, p.z); const r = Math.atan2(-(atras ? -t.z : t.z), atras ? -t.x : t.x), giro = Math.atan2(Math.sin(r - g.rotation.y), Math.cos(r - g.rotation.y)); g.rotation.y = r; g.userData.fuera(p.z > 10.5); return giro; }
    const decir = e => { if (estado !== e) { estado = e; document.dispatchEvent(new CustomEvent('ingreso', { detail: e })); } };
    /* cada paso: recorrido [pista, velocidad, reversa] o espera [segundos, por cuadro] */
    function entra(dest) { const [a, b] = pista0[dest]; const g = nuevo(); en[dest] = g; return [{ g, e: 'llega', pi: calle, v: 6 }, { g, e: 'recepcion', t: 3 }, { g, e: 'recorrido', pi: a, v: 2.6 }, { g, e: 'puesto', pi: b, v: 1.5, atras: true }, { g, e: 'trabajo', t: 5, f: x => g.userData.abrir(Math.min(1, x / 1.2)) }].map(x => ({ ...x, dest })); }
    function sale(dest) { const g = en[dest]; return [{ g, e: 'entrega', t: 1.4, f: x => g.userData.abrir(Math.max(0, 1 - x / 1.2)) }, { g, e: 'entrega', pi: pista0[dest][2], v: 3.6, fin: () => { limpiar(g); if (en[dest] === g) en[dest] = null; } }].map(x => ({ ...x, dest })); }
    function parquear(dest, g = en[dest] || (en[dest] = nuevo())) { ubicar(g, pista0[dest][1], 99, true); g.userData.ruedas.forEach(r => r.e.rotation.y = 0); g.userData.abrir(1); g.scale.setScalar(1); g.visible = true; return g; }
    let turno = 'lubricacion'; parquear('mecanica');
    function siguiente() { if (!cola.length) { if (en[turno]) cola.push(() => sale(turno)); const d = turno; cola.push(() => entra(d)); turno = turno === 'lubricacion' ? 'mecanica' : 'lubricacion'; const f = cola.shift(); cola = [...f(), ...cola]; } while (typeof cola[0] === 'function') cola = [...cola.shift()(), ...cola]; paso = { ...cola.shift(), s: 0, x: 0 }; if (paso.pi) paso.g.rotation.y = paso.g.rotation.y || 0; if (paso.e === 'llega') { ubicar(paso.g, paso.pi, 0); paso.g.scale.setScalar(.01); } decir(paso.e); }
    let permitido = true; const activa = () => !pausa && (L.modo() === 'historia' ? permitido : ['mapa', 'libre', 'ingreso'].includes(L.zona()));
    const cerca = g => { if (L.modo() !== 'libre') return false; const c = L.ojo(); return Math.hypot(c.x - g.position.x, c.z - g.position.z) < 3.6; };
    L.relojes.push(dt => {
      if (!activa()) return false; if (!paso) siguiente();
      const { g, pi } = paso; if (pi && cerca(g)) return true;
      if (pi) { const resta = pi.l - paso.s, v = Math.min(paso.v, Math.sqrt(3 * resta) + .12, Math.sqrt(3 * paso.s) + .5), ds = Math.min(resta, v * dt); paso.s += ds; const giro = ubicar(g, pi, paso.s, paso.atras); g.scale.setScalar(Math.min(1, paso.e === 'llega' ? paso.s / 1.2 + .01 : paso.fin ? resta / 1.2 + .01 : 1)); for (const r of g.userData.ruedas) { r.s.rotation.z -= ds / g.userData.r * (paso.atras ? -1 : 1); if (r.x > 0) { const o = ds ? Math.max(-.55, Math.min(.55, giro / ds * 2.6 * (paso.atras ? -1 : 1))) : 0; r.e.rotation.y += (o - r.e.rotation.y) * Math.min(1, dt * 8); } } if (pi.l - paso.s < .01) { paso.fin && paso.fin(); paso = null; } }
      else { paso.x += dt; paso.f && paso.f(paso.x); if (paso.x >= paso.t) paso = null; }
      return true;
    });
    window.Ingreso = { NOMBRE, permitir(x) { permitido = x; if (!x && paso) { const l = [paso, ...cola].filter(c => c && c.g), v = new Set(); for (const c of l) if (!v.has(c.g)) { v.add(c.g); if (c.fin || c.e === 'entrega') { limpiar(c.g); if (en[c.dest] === c.g) en[c.dest] = null; } else parquear(c.dest, c.g); } paso = null; cola = []; } if (!x) for (const d in en) if (!en[d]) parquear(d); L.mover(); }, estado: () => estado, destino: () => paso ? paso.dest : turno, pausado: () => pausa, pausar(x) { pausa = x; L.mover(); },
      /* deja un carro listo en el puesto para trabajar sobre él */
      asegurar(dest) { if (paso && paso.dest === dest) { if (paso.fin || paso.e === 'entrega') { const g = paso.g; paso = null; cola = cola.filter(c => typeof c === 'function' || c.dest !== dest); limpiar(g); en[dest] = null; } else { paso = null; cola = cola.filter(c => typeof c === 'function' || c.dest !== dest); } } return parquear(dest); },
      enviar(dest) { const otros = [paso, ...cola].filter(c => c && c.g); const vistos = new Set(); for (const c of otros) if (!vistos.has(c.g)) { vistos.add(c.g); if (c.fin || c.e === 'entrega') { limpiar(c.g); if (en[c.dest] === c.g) en[c.dest] = null; } else parquear(c.dest, c.g); } paso = null; if (en[dest]) { limpiar(en[dest]); en[dest] = null; } cola = [() => entra(dest)]; turno = dest === 'lubricacion' ? 'mecanica' : 'lubricacion'; pausa = false; siguiente(); L.mover(); } };
    if (L.quieto) { pausa = true; parquear('lubricacion'); }
    L.mover();
  };
  window.Local ? iniciar() : document.addEventListener('local-listo', iniciar);
}
