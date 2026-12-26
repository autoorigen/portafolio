// Textos y listas del panel. Los usan el programa (Python) y la demo de la página.
// Después del signo = debe quedar JSON válido. Lo que va entre { } se llena con los datos de cada compra.
window.PANEL_TEXTOS = {
  "medios": [
    "Efectivo",
    "Transferencia",
    "Nequi",
    "Daviplata",
    "Tarjeta",
    "Otro medio"
  ],
  "ingresos": [
    "Servicio técnico",
    "Otro ingreso",
    "Aporte de capital"
  ],
  "repuestos": "Repuestos y reparación",
  "egresos": [
    "Repuestos y reparación",
    "Mercancía y accesorios",
    "Arriendo",
    "Servicios públicos e internet",
    "Nómina",
    "Publicidad",
    "Transporte y domicilios",
    "Impuestos",
    "Otro gasto",
    "Retiro de dueños"
  ],
  "capital": [
    "Aporte de capital",
    "Retiro de dueños"
  ],
  "documentos": [
    "cédula de ciudadanía",
    "cédula de extranjería",
    "pasaporte",
    "PPT",
    "NIT"
  ],
  "pruebas": {
    "faceid": "Face ID",
    "screen": "Pantalla / táctil",
    "truetone": "True Tone",
    "camRear": "Cámaras traseras",
    "camFront": "Cámara frontal",
    "mic": "Micrófonos",
    "speaker": "Altavoz",
    "earpiece": "Auricular (llamadas)",
    "wifi": "Wi-Fi / Bluetooth",
    "signal": "Señal / SIM",
    "charge": "Carga y MagSafe",
    "buttons": "Botones"
  },
  "piezas": {
    "pantalla": "Pantalla",
    "bateria": "Batería",
    "camTrasera": "Cámara trasera",
    "camFrontal": "Cámara frontal",
    "placa": "Placa lógica"
  },
  "historial": {
    "nada": "sin cambios registrados",
    "genuina": "reemplazada con pieza genuina de Apple",
    "usada": "pieza de Apple que viene de otro iPhone",
    "desconocida": "pieza desconocida (no genuina o con falla)",
    "pendiente": "reparación sin terminar o no verificada"
  },
  "clausulas": [
    {
      "titulo": "Objeto",
      "texto": "EL VENDEDOR transfiere a LA COMPRADORA, a título de compraventa, la propiedad y posesión del siguiente bien mueble usado: {cosa}, identificado con IMEI {imeis}{serie} (en adelante, EL EQUIPO)."
    },
    {
      "titulo": "Precio y forma de pago",
      "texto": "El precio total es de {valor} ({letras} colombianos), que LA COMPRADORA paga {forma} a la firma de este contrato. Con su firma EL VENDEDOR declara haberlo recibido a satisfacción."
    },
    {
      "titulo": "Propiedad y procedencia lícita",
      "texto": "EL VENDEDOR declara, bajo la gravedad de juramento, que: a) es mayor de edad y tiene plena capacidad para contratar; b) es el único propietario de EL EQUIPO, o actúa autorizado por su propietario mediante el documento que entrega y que hace parte de este contrato; c) lo adquirió de forma lícita y no proviene de hurto, extravío, estafa, contrabando ni de ninguna otra conducta punible; d) su IMEI no ha sido alterado, duplicado ni remarcado, y no tiene reporte de hurto o extravío; e) está libre de embargos, prendas, reclamaciones de terceros, bloqueos y deudas de financiación con operadores, bancos o comercios."
    },
    {
      "titulo": "Estado de EL EQUIPO",
      "texto": "Las partes revisaron EL EQUIPO en presencia de ambas. Su estado, las fallas encontradas y las piezas cambiadas son las que aparecen en el Anexo «Estado del equipo». EL VENDEDOR declara que ese anexo es veraz y completo, y que informó todo daño, reparación, contacto con líquidos o cambio de piezas que conoce."
    },
    {
      "titulo": "Responsabilidad por hechos anteriores a la entrega",
      "texto": "EL VENDEDOR responde por todo hecho, lícito o ilícito, relacionado con la adquisición, tenencia y uso de EL EQUIPO, de sus líneas, cuentas y aplicaciones, ocurrido antes de la fecha y hora de entrega, y asume las consecuencias civiles, administrativas y penales que legalmente le correspondan. LA COMPRADORA adquiere de buena fe, confiando en estas declaraciones, y no asume obligación alguna por esos hechos. LA COMPRADORA responde por el uso de EL EQUIPO a partir de la entrega."
    },
    {
      "titulo": "Saneamiento y devolución del precio",
      "texto": "EL VENDEDOR se obliga al saneamiento por evicción y por vicios ocultos conforme a la ley. Si EL EQUIPO resulta reportado, bloqueado, reclamado por un tercero con mejor derecho, retenido por autoridad por hechos anteriores a la entrega, o si alguna de sus declaraciones es falsa, EL VENDEDOR devolverá el precio completo dentro de los cinco (5) días hábiles siguientes al requerimiento escrito, y pagará los perjuicios que se demuestren. LA COMPRADORA pondrá EL EQUIPO a su disposición, salvo que esté en poder de una autoridad."
    },
    {
      "titulo": "Cuentas, bloqueos e información",
      "texto": "EL VENDEDOR entrega EL EQUIPO sin cuenta de iCloud ni Buscar mi iPhone activos, sin código de bloqueo y sin administración de terceros. Declara que hizo su copia de seguridad y que retiró su información y sus tarjetas SIM, y autoriza a LA COMPRADORA a borrar por completo el contenido que quede. Si después aparece un bloqueo asociado a su cuenta, lo retirará dentro de los dos (2) días siguientes al aviso."
    },
    {
      "titulo": "Entrega y registro del IMEI",
      "texto": "EL EQUIPO se entrega en la fecha de este contrato, junto con los accesorios anotados en el anexo. EL VENDEDOR se obliga a entregar la factura o el comprobante de compra si lo tiene, y a firmar la carta y hacer los trámites que pida su operador para el cambio de propietario en la base de datos de equipos móviles."
    },
    {
      "titulo": "Colaboración con las autoridades",
      "texto": "EL VENDEDOR acepta que LA COMPRADORA conserve este contrato y sus soportes y los entregue a las autoridades competentes cuando los soliciten. Si se detecta un reporte sobre EL EQUIPO, LA COMPRADORA podrá ponerlo a disposición de la autoridad."
    },
    {
      "titulo": "Datos personales",
      "texto": "EL VENDEDOR autoriza a {razon} a tratar sus datos personales, incluida la copia de su documento de identidad, para cumplir y probar este contrato, atender obligaciones legales, tributarias y contables y responder a las autoridades, conforme a la Ley 1581 de 2012. Puede conocer, actualizar, rectificar o pedir la supresión de sus datos, cuando la ley lo permita, en {contacto}."
    },
    {
      "titulo": "Ley aplicable y controversias",
      "texto": "Este contrato se rige por las normas del Código Civil y del Código de Comercio de Colombia sobre compraventa. Las partes procurarán resolver sus diferencias de forma directa y, si no lo logran en quince (15) días, acudirán a conciliación antes de iniciar un proceso judicial."
    },
    {
      "titulo": "Aceptación",
      "texto": "Las partes leyeron este contrato y su anexo, los entienden, los aceptan sin vicios del consentimiento y los firman en dos ejemplares del mismo valor, en {ciudad}, el {fecha}."
    }
  ]
};
