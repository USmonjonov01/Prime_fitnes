/* global process, Buffer */
// /api/* so'rovlarini bir nechta backend serverlar orasida almashtiruvchi proksi.
// Brauzer faqat frontend domeniga (same-origin) murojaat qiladi, shuning uchun refresh cookie (pf_refresh)
// frontend domenida qoladi va server almashganda sessiya uzilmaydi.

const DEFAULT_SERVERS = [
  "https://prime-fitnes-api.fly.dev",
  "https://prime-fitnes-api-ef040.containers.snapdeploy.app",
]

// Vercel env: API_SERVERS="https://a.onrender.com,https://prime-fitnes-api.fly.dev,https://....snapdeploy.app"
// Tartib muhim: birinchisi asosiy server. Oxiridagi "/" va "/api" avtomatik olib tashlanadi.
export function parseServers(raw) {
  const list = String(raw ?? "")
    .split(",")
    .map((s) => s.trim().replace(/\/+$/, "").replace(/\/api$/, ""))
    .filter((s) => /^https?:\/\//.test(s))
  return list.length ? [...new Set(list)] : DEFAULT_SERVERS
}

const SAFE = new Set(["GET", "HEAD", "OPTIONS"])
const SWITCH_STATUS = new Set([502, 503, 504])
const HOP = new Set(["connection", "keep-alive", "transfer-encoding", "te", "trailer", "upgrade", "proxy-authorization", "proxy-authenticate", "host", "content-length", "accept-encoding"])
const DROP_RES = new Set(["connection", "keep-alive", "transfer-encoding", "content-encoding", "content-length"])

// Serverlar holati (serverless nusxa xotirasida, "best effort"): yiqilgan server DOWN_MS davomida oxiriga suriladi.
const down = new Map()

export function createProxy({
  servers = parseServers(process.env.API_SERVERS),
  fetchImpl = fetch,
  attemptTimeoutMs = 12000,
  downMs = 60000,
  now = () => Date.now(),
} = {}) {
  const order = () => {
    const alive = servers.filter((s) => (down.get(s) ?? 0) <= now())
    const dead = servers.filter((s) => (down.get(s) ?? 0) > now())
    return [...alive, ...dead]
  }

  return async function proxy(request) {
    const url = new URL(request.url)
    const method = request.method.toUpperCase()
    const body = SAFE.has(method) ? undefined : Buffer.from(await request.arrayBuffer())

    const headers = new Headers()
    for (const [k, v] of request.headers) if (!HOP.has(k.toLowerCase()) && !k.toLowerCase().startsWith("x-vercel") && k.toLowerCase() !== "x-forwarded-host") headers.set(k, v)

    // Backend rate limit haqiqiy mijoz IP si bo'yicha ishlashi uchun: IP umumiy maxfiy kalit bilan birga yuboriladi.
    // Mijoz o'zi yuborgan x-pf-* sarlavhalar o'chiriladi (soxtalashtirib bo'lmasin).
    for (const k of [...headers.keys()]) if (k.toLowerCase().startsWith("x-pf-")) headers.delete(k)
    const secret = process.env.PROXY_SHARED_SECRET
    const clientIp = (request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for") || "").split(",")[0].trim()
    if (secret && clientIp) {
      headers.set("x-pf-proxy-secret", secret)
      headers.set("x-pf-client-ip", clientIp)
    }

    let lastError = null
    let lastResponse = null
    for (const base of order()) {
      const ctrl = new AbortController()
      const timer = setTimeout(() => ctrl.abort(), attemptTimeoutMs)
      try {
        const res = await fetchImpl(`${base}${url.pathname}${url.search}`, { method, headers, body, redirect: "manual", signal: ctrl.signal })
        clearTimeout(timer)
        if (SWITCH_STATUS.has(res.status)) {
          down.set(base, now() + downMs)
          // Yozuv so'rovida 502/504 server so'rovni bajargan bo'lishi mumkin: faqat 503 (bajarilmagan) da keyingisiga o'tamiz
          if (SAFE.has(method) || res.status === 503) { lastResponse = res; continue }
        } else {
          down.delete(base)
        }
        return toResponse(res)
      } catch (err) {
        clearTimeout(timer)
        down.set(base, now() + downMs)
        lastError = err
        const timedOut = err?.name === "AbortError"
        // Yozuv so'rovi timeout bo'lsa boshqa serverga yubormaymiz: uxlab yotgan server keyin uyg'onib bajarsa, ma'lumot ikki marta yoziladi
        if (!SAFE.has(method) && timedOut) {
          return json(504, { error: { code: "UPSTREAM_TIMEOUT", message: "Server javob bermadi. Biroz kutib qayta urinib ko'ring." } })
        }
      }
    }
    if (lastResponse) return toResponse(lastResponse)
    console.error("[failover] hamma serverlar javob bermadi:", lastError?.message)
    return json(503, { error: { code: "ALL_SERVERS_DOWN", message: "Server vaqtincha ishlamayapti. Birozdan keyin qayta urinib ko'ring." } })
  }
}

function toResponse(res) {
  const headers = new Headers()
  for (const [k, v] of res.headers) if (!DROP_RES.has(k.toLowerCase()) && k.toLowerCase() !== "set-cookie") headers.set(k, v)
  for (const c of res.headers.getSetCookie?.() ?? []) headers.append("set-cookie", c)
  const noBody = res.status === 204 || res.status === 304
  return new Response(noBody ? null : res.body, { status: res.status, headers })
}

const json = (status, data) => new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } })

export const _resetForTests = () => down.clear()
