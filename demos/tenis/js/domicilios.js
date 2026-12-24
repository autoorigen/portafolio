// TARIFAS DE DOMICILIO desde Envigado, en pesos. Son una PROPUESTA hecha con precios publicados
// por mensajerías y tiendas (ver docs/domicilios.md). Confirmar con la mensajería antes de cobrar.
// precio: null = se cotiza a mano y el pedido no deja pagar hasta tener el valor.
window.ZONAS = [
  { municipio: "Envigado", zonas: [["envigado", "Todo Envigado", 8000]] },
  { municipio: "Sabaneta", zonas: [["sabaneta", "Todo Sabaneta", 10000]] },
  { municipio: "Itagüí", zonas: [["itagui", "Todo Itagüí", 10000]] },
  { municipio: "La Estrella", zonas: [["la-estrella", "Toda La Estrella", 12000]] },
  { municipio: "Caldas", zonas: [["caldas", "Todo Caldas", 18000]] },
  { municipio: "Medellín", zonas: [
    ["med-sur", "El Poblado y Guayabal", 10000],
    ["med-centro", "Belén, Laureles-Estadio, La América y Centro", 12000],
    ["med-oriente", "Buenos Aires, Villa Hermosa y San Javier", 13000],
    ["med-norte", "Robledo, Castilla, Doce de Octubre, Aranjuez, Manrique, Popular y Santa Cruz", 15000],
    ["med-prado", "San Antonio de Prado y Altavista", 16000],
    ["med-cristobal", "San Cristóbal", 20000],
    ["med-rural", "Santa Elena y Palmitas", null],
  ] },
  { municipio: "Bello", zonas: [["bello", "Todo Bello", 16000]] },
].map((m) => ({ ...m, zonas: m.zonas.map(([id, nombre, precio]) => ({ id, nombre, precio, municipio: m.municipio })) }));

window.zona = (id) => ZONAS.flatMap((m) => m.zonas).find((z) => z.id === id);
