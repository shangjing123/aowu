#!/usr/bin/env python3
"""为本机调试提供 H5 和模型资源，限制到项目 docs 目录。"""
import json
from voice import config, generate
import argparse
import functools
import http.server
from pathlib import Path

class LocalServer(http.server.ThreadingHTTPServer):
    request_queue_size = 96

class Page(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
        '.js':'text/javascript', '.mjs':'text/javascript', '.wasm':'application/wasm',
        '.glb':'model/gltf-binary', '.tflite':'application/octet-stream'}

    def do_POST(self):
        # 仅接受本机页面的显式操作。浏览器无法传入目标网址、提示词或凭据。
        host = f'127.0.0.1:{self.server.server_port}'
        if (self.path != '/api/voice' or self.headers.get('Host') != host
                or self.headers.get('Origin') != 'http://' + host
                or self.headers.get('X-Aowu-Action') != 'voice'
                or self.headers.get('Content-Length', '0') != '0'
                or self.headers.get('Transfer-Encoding')):
            return self.send_error(403)
        try:
            options = config()
            result = {'line': generate(options)} if all(options) else {'error': 'empty'}
        except Exception:
            # 不回显上游错误、地址或授权请求头。
            result = {'error': 'failed'}
        body = json.dumps(result).encode()
        self.send_response(200)
        self.send_header('Content-Type','application/json')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, fmt, *args):
        if len(args)>1 and str(args[1]) not in ('200', '304', '206'):
            super().log_message(fmt,*args)

    def end_headers(self):
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Frame-Options','DENY')
        super().end_headers()

if __name__=='__main__':
    cli=argparse.ArgumentParser()
    cli.add_argument('--port', type=int, default=4173)
    cli.add_argument('--open',action='store_true')
    args=cli.parse_args()
    root=Path(__file__).resolve().parents[1]/'docs'
    page=functools.partial(Page,directory=str(root))
    try:
        server=LocalServer(('127.0.0.1',args.port),page)
    except OSError:
        server=LocalServer(('127.0.0.1',0),page)
    with server:
        url=f'http://127.0.0.1:{server.server_port}/'
        print(f'嗷呜 H5   {url}',flush=True)
        if args.open:
            import webbrowser
            webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
