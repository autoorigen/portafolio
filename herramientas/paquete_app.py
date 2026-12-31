#!/usr/bin/env python3
"""Genera app-paquete.json, la lista de archivos que descarga la app Tarjetero.

Se ejecuta antes de publicar cualquier cambio del sitio: python3 herramientas/paquete_app.py
"""
import hashlib
import json
import time
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
CARPETAS = ["datos", "img", "demos", "proyectos", "simulaciones", "cotizador", "videos"]
OMITIR = {".py", ".md"}
APP_MINIMA = 1  # subir solo si el contenido necesita una versión nueva de la app

archivos = [RAIZ / "index.html"]
for carpeta in CARPETAS:
    archivos += [a for a in (RAIZ / carpeta).rglob("*")
                 if a.is_file() and a.suffix not in OMITIR
                 and not any(p.startswith(".") for p in a.relative_to(RAIZ).parts)]

paquete = {
    "version": int(time.time()),
    "appMinima": APP_MINIMA,
    "archivos": {a.relative_to(RAIZ).as_posix(): hashlib.sha256(a.read_bytes()).hexdigest() for a in sorted(archivos)},
}
(RAIZ / "app-paquete.json").write_text(json.dumps(paquete, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print(f"app-paquete.json: versión {paquete['version']}, {len(archivos)} archivos")
