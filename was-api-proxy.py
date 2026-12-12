#!/usr/bin/env python3
"""
was-api-proxy.py — proxy CORS mínimo para el WAS Card Opener.

Úsalo cuando la fuente de datos (API del juego, servidor de la comunidad, etc.)
no envíe la cabecera Access-Control-Allow-Origin y el navegador bloquee la petición.

Uso:
    python was-api-proxy.py <url-de-la-fuente> [puerto]

Ejemplo:
    python was-api-proxy.py https://api.ejemplo.com/jugadores 8080

Después, en el opener (pestaña DATOS EN VIVO) usa como URL:
    http://localhost:8080/api/players.json
"""
import json
import sys
import urllib.request
import urllib.error
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

UPSTREAM = None
if len(sys.argv) > 1:
    UPSTREAM = sys.argv[1]
PORT = int(sys.argv[2]) if len(sys.argv) > 2 else 8080

CORS = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "*",
}


class Handler(BaseHTTPRequestHandler):
    def _cors(self):
        for k, v in CORS.items():
            self.send_header(k, v)

    def do_OPTIONS(self):
        self.send_response(204)
        self._cors()
        self.end_headers()

    def do_GET(self):
        if self.path.startswith("/health"):
            body = json.dumps({"ok": True, "upstream": UPSTREAM}).encode()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self._cors()
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return

        if self.path.startswith("/api/players.json"):
            src = UPSTREAM
            if "url=" in self.path:
                from urllib.parse import urlparse, parse_qs
                qs = parse_qs(urlparse(self.path).query)
                if qs.get("url"):
                    src = qs["url"][0]
            if not src:
                body = b'{"error":"falta la URL de la fuente: python was-api-proxy.py <url> [puerto]"}'
                self.send_response(400)
                self.send_header("Content-Type", "application/json")
                self._cors()
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)
                return
            try:
                req = urllib.request.Request(src, headers={"User-Agent": "was-opener-proxy/1.0"})
                with urllib.request.urlopen(req, timeout=30) as r:
                    data = r.read()
                    ctype = r.headers.get("Content-Type", "application/json")
                self.send_response(200)
                self.send_header("Content-Type", ctype)
                self._cors()
                self.send_header("Content-Length", str(len(data)))
                self.end_headers()
                self.wfile.write(data)
            except urllib.error.HTTPError as e:
                body = json.dumps({"error": f"HTTP {e.code} desde la fuente"}).encode()
                self.send_response(502)
                self.send_header("Content-Type", "application/json")
                self._cors()
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)
            except Exception as e:
                body = json.dumps({"error": str(e)}).encode()
                self.send_response(502)
                self.send_header("Content-Type", "application/json")
                self._cors()
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)
            return

        self.send_response(404)
        self._cors()
        self.end_headers()

    def log_message(self, fmt, *args):
        pass


if __name__ == "__main__":
    if not UPSTREAM:
        print(__doc__)
        sys.exit(1)
    srv = ThreadingHTTPServer(("127.0.0.1", PORT), Handler)
    print(f"Proxy listo: http://localhost:{PORT}/api/players.json  ->  {UPSTREAM}")
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass
