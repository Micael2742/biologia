from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import unquote, urlsplit
import json

BASE_DIR = Path(__file__).resolve().parent


def load_env():
    env = {}
    env_path = BASE_DIR / '.env'
    if not env_path.exists():
        return env

    for raw_line in env_path.read_text(encoding='utf-8').splitlines():
        line = raw_line.strip()
        if not line or line.startswith('#') or '=' not in line:
            continue
        key, value = line.split('=', 1)
        env[key.strip()] = value.strip()
    return env


class PortalHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(BASE_DIR), **kwargs)

    def end_headers(self):
        origin = self.headers.get('Origin')
        if origin:
            parsed_origin = urlsplit(origin)
            if parsed_origin.scheme == 'http' and parsed_origin.hostname in ('localhost', '127.0.0.1'):
                self.send_header('Access-Control-Allow-Origin', origin)
                self.send_header('Vary', 'Origin')
        super().end_headers()

    def do_GET(self):
        requested_path = unquote(self.path.split('?', 1)[0])
        resolved_path = (BASE_DIR / requested_path.lstrip('/')).resolve()
        if BASE_DIR not in resolved_path.parents and resolved_path != BASE_DIR:
            self.send_error(404)
            return
        if resolved_path == (BASE_DIR / '.env').resolve():
            self.send_error(404)
            return

        if requested_path == '/env-config':
            env = load_env()
            payload = json.dumps({
                'url': env.get('SUPABASE_URL', ''),
                'publishableKey': env.get('SUPABASE_PUBLISHABLE_KEY', '')
            }).encode('utf-8')
            self.send_response(200)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.send_header('Cache-Control', 'no-store')
            self.send_header('Content-Length', str(len(payload)))
            self.end_headers()
            self.wfile.write(payload)
            return

        if requested_path.endswith(('.html', '.js', '.css')):
            file_path = resolved_path
            if file_path.is_file():
                content = file_path.read_bytes()
                content_type = 'text/html; charset=utf-8' if requested_path.endswith('.html') else (
                    'application/javascript; charset=utf-8' if requested_path.endswith('.js') else 'text/css; charset=utf-8'
                )
                self.send_response(200)
                self.send_header('Content-Type', content_type)
                self.send_header('Cache-Control', 'no-store, must-revalidate')
                self.send_header('Content-Length', str(len(content)))
                self.end_headers()
                self.wfile.write(content)
                return
        super().do_GET()


if __name__ == '__main__':
    server = ThreadingHTTPServer(('127.0.0.1', 5500), PortalHandler)
    print('Portal disponível em http://localhost:5500')
    server.serve_forever()
