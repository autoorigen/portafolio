// Registros inventados para que la demo abra con progreso
if (!localStorage.getItem('gimnasio-demo')) try {
  const reg = {}, D = [27, 24, 20, 17, 13, 10, 6, 3, 1], f = n => { const d = new Date(); d.setDate(d.getDate() - n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  D.forEach((n, i) => { [['press-pecho-maquina', 60], ['prensa', 140], ['jalon-pecho', 70]].forEach(([ej, p], k) => { const id = `d${i}${k}`; reg[id] = {id, ej, fecha:f(n), ts:i * 10 + k, series:[1, 2, 3].map(() => ({p:p + Math.floor(i / 2) * 5, u:'lb', r:10 + i % 3}))}; }); reg['c' + i] = {id:'c' + i, ej:'caminadora', fecha:f(n), ts:i * 10 + 9, min:15 + i, modo:'caminar', kmh:5.5, kcal:70 + i * 5}; });
  [['trote', 25, 30, 4.2], ['skate', 22, 45, 0], ['trote', 15, 34, 5], ['skate', 8, 50, 0], ['trote', 4, 38, 5.8]].forEach(([ej, n, min, km], i) => { reg['s' + i] = {id:'s' + i, ej, fecha:f(n), ts:i, min, esf:1, kcal:Math.round(min * (ej === 'trote' ? 9 : 5.5)), est:true, ...(km ? {modo:'trotar', km, kmh:Math.round(km / min * 600) / 10} : {})}; });
  localStorage.setItem('gimnasio-demo', JSON.stringify({registros:reg, maquinas:{}, ajustes:{}, pend:{}}));
} catch (e) {}
