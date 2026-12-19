/* global process, Buffer */
import { parseServers } from "./_lib/failover.js"

// GET /api/failover-status: har bir backend serverning /health holati va kechikishi.
// Uxlab yotgan bepul server uyg'onguncha 1 daqiqagacha vaqt oladi, shuning uchun timeout uzun.
export default {
  async fetch() {
    const servers = parseServers(process.env.API_SERVERS)
    const results = await Promise.all(servers.map(async (url) => {
      const t0 = Date.now()
      try {
        const res = await fetch(`${url}/health`, { signal: AbortSignal.timeout(15000) })
        const data = await res.json().catch(() => ({}))
        return { url, ok: res.ok, status: res.status, ms: Date.now() - t0, instance: data.instance ?? null }
      } catch (err) {
        return { url, ok: false, status: 0, ms: Date.now() - t0, error: err?.name === "TimeoutError" ? "timeout" : "unreachable" }
      }
    }))
    return new Response(JSON.stringify({ checkedAt: new Date().toISOString(), servers: results }, null, 2), {
      headers: { "content-type": "application/json", "cache-control": "no-store" },
    })
  },
}
