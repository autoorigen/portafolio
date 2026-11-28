#!/usr/bin/env python3
"""Escaner OBD2 para ELM327 (solo libreria estandar): DTC, monitores y muestreo en vivo."""
import os, sys, termios, time, select

PORT = sys.argv[1] if len(sys.argv) > 1 else "/dev/ttyACM0"
SECS = int(sys.argv[2]) if len(sys.argv) > 2 else 60
BAUDS = [115200, 38400, 9600, 57600, 230400]
BMAP = {9600: termios.B9600, 38400: termios.B38400, 57600: termios.B57600,
        115200: termios.B115200, 230400: termios.B230400}

def open_port(baud):
    fd = os.open(PORT, os.O_RDWR | os.O_NOCTTY | os.O_NONBLOCK)
    a = termios.tcgetattr(fd)
    a[0] = 0; a[1] = 0
    a[2] = termios.CS8 | termios.CREAD | termios.CLOCAL
    a[3] = 0; a[4] = a[5] = BMAP[baud]
    termios.tcsetattr(fd, termios.TCSANOW, a)
    termios.tcflush(fd, termios.TCIOFLUSH)
    return fd

def cmd(fd, c, timeout=5.0):
    os.write(fd, (c + "\r").encode())
    buf, end = b"", time.time() + timeout
    while time.time() < end:
        r, _, _ = select.select([fd], [], [], 0.1)
        if r:
            try: buf += os.read(fd, 1024)
            except BlockingIOError: pass
            if buf.endswith(b">"): break
    return buf.decode(errors="replace").replace(">", "").replace("\r", "\n").strip()

def lines(resp, c):
    out = [l.strip() for l in resp.split("\n") if l.strip() and l.strip() != c]
    return [l for l in out if not l.startswith("SEARCHING")]

def hexbytes(l):
    try: return [int(x, 16) for x in l.split()]
    except ValueError: return None

def decode_dtcs(data):
    d = []
    for i in range(0, len(data) - 1, 2):
        a, b = data[i], data[i + 1]
        if a or b: d.append("PCBU"[a >> 6] + str((a >> 4) & 3) + "%X%02X" % (a & 0xF, b))
    return d

def dtc_query(fd, mode):
    resp = cmd(fd, mode, 8); res = []
    for l in lines(resp, mode):
        b = hexbytes(l)
        if not b: res.append("[" + l + "]"); continue
        if b[0] == int(mode, 16) + 0x40: res += decode_dtcs(b[1:])
    return resp, res

def pid(fd, p):
    resp = cmd(fd, "01" + p, 5)
    for l in lines(resp, "01" + p):
        b = hexbytes(l)
        if b and len(b) >= 2 and b[0] == 0x41 and b[1] == int(p, 16): return b[2:]
    return None

def main():
    fd = None
    for baud in BAUDS:
        try: fd = open_port(baud)
        except PermissionError: print("ERROR: sin permiso en", PORT); sys.exit(2)
        cmd(fd, "", 1)
        r = cmd(fd, "ATZ", 4) + " " + cmd(fd, "ATI", 2)
        if "ELM" in r.upper():
            print("Adaptador a %d baudios: %s" % (baud, r.replace("\n", " "))); break
        os.close(fd); fd = None
    if fd is None: print("ERROR: el adaptador no respondio"); sys.exit(3)
    for c in ("ATE0", "ATL0", "ATS1", "ATH0", "ATSP0"): cmd(fd, c, 2)
    print("Voltaje (ATRV):", cmd(fd, "ATRV", 2))
    r = cmd(fd, "0100", 15)
    if "41 00" not in r: print("ERROR: sin comunicacion con la ECU:", r); sys.exit(4)

    s = pid(fd, "01")
    if s:
        print("Check Engine:", "ENCENDIDA" if s[0] & 0x80 else "apagada", "| DTC:", s[0] & 0x7F)
        for i, nm in enumerate(["Misfire", "Combustible", "Componentes"]):
            if s[1] & (1 << i): print("  Monitor %-14s %s" % (nm, "INCOMPLETO" if s[1] & (1 << (i + 4)) else "completo"))
        for i, nm in enumerate(["Catalizador", "Cat.calentado", "EVAP", "Aire sec.", "A/C", "Sensor O2", "Calent. O2", "EGR"]):
            if s[2] & (1 << i): print("  Monitor %-14s %s" % (nm, "INCOMPLETO" if s[3] & (1 << i) else "completo"))
    for mode, t in (("03", "Confirmados"), ("07", "Pendientes")):
        raw, d = dtc_query(fd, mode)
        print("Codigos %s: %s   (raw: %s)" % (t, ", ".join(d) or "ninguno", raw.replace("\n", " | ")))
    b = pid(fd, "03"); print("Estado combustible:", b)

    print("\n  t   RPM   ECT  IAT  MAF carga avance STFT  LTFT O2S1 O2S2  TPS")
    t0 = time.time(); rows = []
    F = {"0C": lambda b: (b[0] * 256 + b[1]) / 4, "05": lambda b: b[0] - 40, "0F": lambda b: b[0] - 40,
         "10": lambda b: (b[0] * 256 + b[1]) / 100, "04": lambda b: b[0] * 100 / 255,
         "0E": lambda b: b[0] / 2 - 64, "06": lambda b: b[0] * 100 / 128 - 100,
         "07": lambda b: b[0] * 100 / 128 - 100, "14": lambda b: b[0] / 200,
         "15": lambda b: b[0] / 200, "11": lambda b: b[0] * 100 / 255}
    order = ["0C", "05", "0F", "10", "04", "0E", "06", "07", "14", "15", "11"]
    while time.time() - t0 < SECS:
        v = []
        for p in order:
            bb = pid(fd, p); v.append(F[p](bb) if bb else float("nan"))
        rows.append(v)
        print("%3d %5.0f %4.0f %4.0f %4.1f %5.1f %6.1f %5.1f %5.1f %4.2f %4.2f %4.1f" % ((time.time() - t0,) + tuple(v)), flush=True)
    rpm = [r[0] for r in rows if r[0] == r[0]]
    if rpm: print("\nRPM min %.0f / max %.0f / prom %.0f" % (min(rpm), max(rpm), sum(rpm) / len(rpm)))
    o2 = [r[8] for r in rows if r[8] == r[8]]
    if o2: print("O2S1: %d de %d lecturas > 0.45V (rico)" % (sum(x > 0.45 for x in o2), len(o2)))
    print("Voltaje final:", cmd(fd, "ATRV", 2))
    os.close(fd)

if __name__ == "__main__":
    main()
