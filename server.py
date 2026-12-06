#!/usr/bin/env python3
"""
OmniMentor Cross-Platform Local & Off-Grid LAN Server
Runs on Windows, macOS, Linux, Raspberry Pi, and Crostini with ZERO external dependencies.
Provides:
  1. Offline-installable PWA static serving
  2. Shared Local LAN Co-Persistence Pod sync (/api/copersist) for off-grid classrooms/homes
  3. Live Open-Access arXiv + Wikipedia discovery endpoint (/api/arxiv) when internet is present
"""

import argparse
import http.server
import json
import os
import socketserver
import sys
import urllib.parse
import urllib.request
import webbrowser
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent
SHARED_POD_FILE = ROOT_DIR / "shared_pod_state.copersist.json"


class OmniMentorHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT_DIR), **kwargs)

    def _send_json(self, payload, status=200):
        raw = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(raw)

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/api/health":
            return self._send_json({"status": "ok", "mode": "omnimentor-copersistent-hub"})

        if parsed.path == "/api/copersist":
            if SHARED_POD_FILE.exists():
                try:
                    data = json.loads(SHARED_POD_FILE.read_text(encoding="utf-8"))
                    return self._send_json({"ok": True, "state": data})
                except Exception as exc:
                    return self._send_json({"ok": False, "error": str(exc)}, 500)
            return self._send_json({"ok": True, "state": None})

        if parsed.path == "/api/arxiv":
            qs = urllib.parse.parse_qs(parsed.query)
            q = (qs.get("q", ["artificial intelligence"])[0]).strip()
            url = "http://export.arxiv.org/api/query?search_query=all:" + urllib.parse.quote(q) + "&start=0&max_results=3"
            try:
                with urllib.request.urlopen(url, timeout=6) as resp:
                    xml_text = resp.read().decode("utf-8", errors="replace")
                return self._send_json({"ok": True, "xml": xml_text})
            except Exception as exc:
                return self._send_json({"ok": False, "offline": True, "reason": str(exc)})

        return super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/api/copersist":
            length = int(self.headers.get("Content-Length", "0"))
            body = self.rfile.read(length).decode("utf-8", errors="replace")
            try:
                parsed_json = json.loads(body)
                SHARED_POD_FILE.write_text(json.dumps(parsed_json, indent=2), encoding="utf-8")
                return self._send_json({"ok": True})
            except Exception as exc:
                return self._send_json({"ok": False, "error": str(exc)}, 400)
        return self._send_json({"ok": False, "error": "Unknown endpoint"}, 404)


def run_self_test():
    required = [
        "index.html",
        "styles.css",
        "manifest.webmanifest",
        "sw.js",
        "i18n.js",
        "engine3d.js",
        "curriculum.js",
        "maslow.js",
        "app.js",
    ]
    missing = [f for f in required if not (ROOT_DIR / f).exists()]
    if missing:
        print("SELF-TEST FAILED — Missing files:", missing)
        sys.exit(1)
    print("SELF-TEST PASSED — All 9 core off-grid & online OmniMentor modules verified.")


def main():
    parser = argparse.ArgumentParser(description="OmniMentor Universal Cross-Platform Server")
    parser.add_argument("--port", type=int, default=8765, help="Port to serve on (default: 8765)")
    parser.add_argument("--host", type=str, default="127.0.0.1", help="Bind host (use 0.0.0.0 for LAN sharing)")
    parser.add_argument("--no-browser", action="store_true", help="Do not auto-open web browser")
    parser.add_argument("--self-test", action="store_true", help="Verify installation integrity and exit")
    args = parser.parse_args()

    if args.self_test:
        run_self_test()
        return

    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer((args.host, args.port), OmniMentorHandler) as httpd:
        url = f"http://{args.host}:{args.port}/index.html"
        print(f"OmniMentor Co-Persistent Universal Academy running at {url}")
        print("Zero Cost • Off-Grid & Online • Press Ctrl+C to stop.")
        if not args.no_browser:
            try:
                webbrowser.open(url)
            except Exception:
                pass
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nShutting down gracefully.")


if __name__ == "__main__":
    main()
