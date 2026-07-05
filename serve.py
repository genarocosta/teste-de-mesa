#!/usr/bin/env python3
"""Servidor de desenvolvimento com cache desabilitado.

Uso: python3 serve.py [porta]  (padrão: 8000)

Substitui `python3 -m http.server`. Envia Cache-Control: no-cache para que
o navegador sempre revalide os módulos ES — evita rodar código antigo após
uma edição (era necessário hard-reload com o http.server puro).
"""
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class NoCacheHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    server = ThreadingHTTPServer(('', port), NoCacheHandler)
    print(f'Servindo em http://localhost:{port} (cache desabilitado)')
    server.serve_forever()
