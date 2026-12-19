import { test, beforeEach } from "node:test"
import assert from "node:assert/strict"
import http from "node:http"
import { createProxy, parseServers, _resetForTests } from "../api/_lib/failover.js"

const listen = (handler) => new Promise((resolve) => {
  const s = http.createServer(handler)
  s.listen(0, "127.0.0.1", () => resolve({ s, url: `http://127.0.0.1:${s.address().port}` }))
})
const body = (req) => new Promise((r) => { let d = ""; req.on("data", (c) => (d += c)); req.on("end", () => r(d)) })
const calls = { a: 0, b: 0, c: 0 }
const mk = (name, status, extra = {}) => listen(async (req, res) => {
  calls[name]++
  const b = await body(req)
  if (extra.hang) return // javob bermaydi
  res.writeHead(status, { "content-type": "application/json", ...(extra.cookie ? { "set-cookie": "pf_refresh=abc; Path=/api/auth; HttpOnly; Secure; SameSite=None" } : {}) })
  res.end(JSON.stringify({ name, method: req.method, url: req.url, body: b, auth: req.headers.authorization ?? null, cookie: req.headers.cookie ?? null }))
})
const req = (method, path, init = {}) => new Request(`https://app.test${path}`, { method, ...init })

beforeEach(() => { _resetForTests(); calls.a = calls.b = calls.c = 0 })

test("parseServers: /api va / olib tashlanadi, takrorlar yo'q", () => {
  assert.deepEqual(parseServers("https://a.dev/api, https://b.dev/ ,https://a.dev"), ["https://a.dev", "https://b.dev"])
  assert.ok(parseServers("").length >= 2)
})

test("birinchi server ishlasa, boshqalarga murojaat yo'q; cookie va sarlavhalar o'tadi", async () => {
  const a = await mk("a", 200, { cookie: true }), b = await mk("b", 200)
  const proxy = createProxy({ servers: [a.url, b.url] })
  const res = await proxy(req("POST", "/api/auth/login?x=1", { body: JSON.stringify({ p: 1 }), headers: { authorization: "Bearer t", cookie: "k=v", "content-type": "application/json" } }))
  const data = await res.json()
  assert.equal(res.status, 200)
  assert.equal(data.name, "a"); assert.equal(data.url, "/api/auth/login?x=1"); assert.equal(data.body, '{"p":1}')
  assert.equal(data.auth, "Bearer t"); assert.equal(data.cookie, "k=v")
  assert.match(res.headers.getSetCookie()[0], /pf_refresh=abc.*SameSite=None/)
  assert.equal(calls.b, 0)
  a.s.close(); b.s.close()
})

test("GET: 503 bo'lsa keyingi serverga o'tadi va yiqilgan serverni eslab qoladi", async () => {
  const a = await mk("a", 503), b = await mk("b", 200)
  const proxy = createProxy({ servers: [a.url, b.url] })
  assert.equal((await (await proxy(req("GET", "/api/plans"))).json()).name, "b")
  assert.equal((await (await proxy(req("GET", "/api/plans"))).json()).name, "b")
  assert.equal(calls.a, 1) // ikkinchi so'rovda a ga umuman bormadi
  a.s.close(); b.s.close()
})

test("ulanish rad etilsa (server o'chiq) POST ham keyingisiga o'tadi, bir marta bajariladi", async () => {
  const dead = await listen(() => {}); const deadUrl = dead.url; await new Promise((r) => dead.s.close(r))
  const b = await mk("b", 200)
  const proxy = createProxy({ servers: [deadUrl, b.url] })
  const res = await proxy(req("POST", "/api/customers", { body: "{}", headers: { "content-type": "application/json" } }))
  assert.equal((await res.json()).name, "b"); assert.equal(calls.b, 1)
  b.s.close()
})

test("POST timeout bo'lsa boshqa serverga yuborilmaydi (ikki marta yozilmasin), 504", async () => {
  const a = await mk("a", 200, { hang: true }), b = await mk("b", 200)
  const proxy = createProxy({ servers: [a.url, b.url], attemptTimeoutMs: 200 })
  const res = await proxy(req("POST", "/api/visits", { body: "{}", headers: { "content-type": "application/json" } }))
  assert.equal(res.status, 504); assert.equal(calls.b, 0)
  a.s.close(); b.s.close(); a.s.closeAllConnections?.()
})

test("GET timeout bo'lsa keyingisiga o'tadi", async () => {
  const a = await mk("a", 200, { hang: true }), b = await mk("b", 200)
  const proxy = createProxy({ servers: [a.url, b.url], attemptTimeoutMs: 200 })
  assert.equal((await (await proxy(req("GET", "/api/plans"))).json()).name, "b")
  a.s.closeAllConnections?.(); a.s.close(); b.s.close()
})

test("401/404/422 da almashmaydi", async () => {
  for (const st of [401, 404, 422]) {
    _resetForTests(); calls.a = calls.b = 0
    const a = await mk("a", st), b = await mk("b", 200)
    const res = await createProxy({ servers: [a.url, b.url] })(req("GET", "/api/me"))
    assert.equal(res.status, st); assert.equal(calls.b, 0)
    a.s.close(); b.s.close()
  }
})

test("hamma serverlar o'lik bo'lsa 503 ALL_SERVERS_DOWN; 503 javobi bo'lsa o'sha qaytadi", async () => {
  const d1 = await listen(() => {}); const u1 = d1.url; await new Promise((r) => d1.s.close(r))
  const res = await createProxy({ servers: [u1] })(req("GET", "/api/me"))
  assert.equal(res.status, 503); assert.equal((await res.json()).error.code, "ALL_SERVERS_DOWN")
  _resetForTests()
  const a = await mk("a", 503)
  assert.equal((await createProxy({ servers: [a.url] })(req("GET", "/api/me"))).status, 503)
  a.s.close()
})

test("Telegram webhook: maxfiy sarlavha o'tadi", async () => {
  const a = await listen(async (rq, rs) => { rs.end(JSON.stringify({ s: rq.headers["x-telegram-bot-api-secret-token"] })) })
  const res = await createProxy({ servers: [a.url] })(req("POST", "/api/telegram/webhook", { body: "{}", headers: { "x-telegram-bot-api-secret-token": "sekret" } }))
  assert.equal((await res.json()).s, "sekret")
  a.s.close()
})
