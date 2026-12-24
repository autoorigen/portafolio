{ // Abre la simulación que diga la dirección: index.html#finanzas
  const abre = () => { const id = location.hash.slice(1), s = S[id] || S.finanzas; vivos.forEach(clearInterval); vivos.length = 0; app.className = `${s.marco} ${S[id] ? id : 'finanzas'}`; document.title = 'Simulación · ' + s.nombre; s.abre(app); };
  addEventListener('hashchange', abre); abre();
  const avisa = () => { try { parent.postMessage({altoSim:Math.ceil(document.body.getBoundingClientRect().height)}, '*'); } catch (e) {} };
  const ob = new ResizeObserver(avisa); ob.observe(document.body);
}
