import http, { type Server } from "node:http"
import type { AddressInfo } from "node:net"

export interface TestServerHandle {
  baseUrl: string
  close: () => Promise<void>
}

const SAMPLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#38bdf8" />
      <stop offset="100%" stop-color="#e0f2fe" />
    </linearGradient>
  </defs>
  <rect width="800" height="600" fill="url(#sky)" />
  <circle cx="400" cy="280" r="110" fill="#facc15" />
  <rect x="0" y="450" width="800" height="150" fill="#22c55e" />
</svg>`

function renderPage(theme: "light" | "dark", pathname: string): string {
  const isDark = theme === "dark"
  const bg = isDark ? "#0f172a" : "#ffffff"
  const fg = isDark ? "#f8fafc" : "#0f172a"
  const cardBg = isDark ? "#1e293b" : "#f1f5f9"

  return `<!DOCTYPE html>
<html lang="en" style="background-color: ${bg}; color: ${fg};">
  <head>
    <meta charset="UTF-8" />
    <title>Browse Assist E2E Fixture (${pathname})</title>
    <style>
      html, body {
        margin: 0;
        padding: 0;
        background-color: ${bg};
        color: ${fg};
        font-family: system-ui, -apple-system, sans-serif;
      }
      main {
        padding: 24px 64px;
        min-height: 3200px;
      }
      .card {
        background: ${cardBg};
        border: 1px solid rgba(148, 163, 184, 0.35);
        border-radius: 12px;
        padding: 16px;
        margin-bottom: 24px;
        max-width: 480px;
      }
    </style>
  </head>
  <body style="background-color: ${bg}; color: ${fg};">
    <main>
      <h1 id="page-title">Browse Assist E2E Test Page</h1>
      <p id="current-path">${pathname}</p>

      <div id="right-click-trap" class="card">
        Right-click restricted region (used to verify Allow Right Click)
      </div>

      <div class="card">
        <img
          id="preview-target"
          src="/assets/sample.svg"
          width="120"
          height="90"
          alt="Preview Target"
        />
      </div>

      <div class="card">
        <button id="spa-go-blocked" type="button">Navigate /spa/blocked</button>
        <button id="spa-go-allowed" type="button">Navigate /spa/allowed</button>
      </div>

      <div id="scroll-anchor" style="margin-top: 2400px;">Bottom marker</div>
    </main>

    <script>
      const trap = document.getElementById("right-click-trap");
      trap.addEventListener("contextmenu", (event) => {
        event.preventDefault();
      });

      function pushPath(nextPath) {
        history.pushState({ path: nextPath }, "", nextPath);
        document.getElementById("current-path").textContent = window.location.pathname;
      }

      document.getElementById("spa-go-blocked").addEventListener("click", () => {
        pushPath("/spa/blocked");
      });

      document.getElementById("spa-go-allowed").addEventListener("click", () => {
        pushPath("/spa/allowed");
      });
    </script>
  </body>
</html>`
}

/**
 * Starts a local HTTP test server on an ephemeral localhost port.
 * Required because Chrome content scripts only inject on http/https origins.
 */
export async function startTestServer(): Promise<TestServerHandle> {
  const server: Server = http.createServer((req, res) => {
    const reqUrl = new URL(req.url ?? "/", "http://127.0.0.1")

    if (reqUrl.pathname === "/assets/sample.svg") {
      res.writeHead(200, { "Content-Type": "image/svg+xml; charset=utf-8" })
      res.end(SAMPLE_SVG)
      return
    }

    const theme = reqUrl.searchParams.get("theme") === "dark" ? "dark" : "light"
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" })
    res.end(renderPage(theme, reqUrl.pathname))
  })

  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve())
  })

  const address = server.address() as AddressInfo
  const baseUrl = `http://127.0.0.1:${address.port}`

  return {
    baseUrl,
    close: () =>
      new Promise<void>((resolve, reject) => {
        server.closeAllConnections()
        server.close((err) => {
          if (err) reject(err)
          else resolve()
        })
      })
  }
}
