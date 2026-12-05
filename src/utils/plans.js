import { useEffect, useState, useSyncExternalStore } from "react"
import api from "../axios"
import { formatMoney } from "./format"

// Abonementlar serverdan olinadi (GET /plans, xodim uchun GET /plans/manage). Ro'yxat shu yerda bir marta yuklanib,
// Home, Services, About va Compare orasida bo'lishiladi: sahifa almashganda qayta so'ramaydi.
// Server uxlab qolgan bo'lishi mumkin (Render bepul reja): so'rov 60 soniyagacha kutadi, status esa
// "loading" | "ready" | "error" bo'lib turadi, shunda sahifa foydalanuvchiga haqiqiy holatni ko'rsatadi.

const PATHS = { public: "/plans", all: "/plans/manage" } // all: arxivdagilar ham bor (xodim va ega uchun)
const SLOW_MS = 4000 // shundan keyin "server uyg'onmoqda" deb aytamiz
const stores = {}

const MONTHS = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"]

// "2026-12-30T18:59:59Z" -> "30-dekabr" (Toshkent vaqti bilan: chegirma shu kun oxirigacha)
export const dateText = (iso) => {
     const d = new Date(new Date(iso).getTime() + 5 * 60 * 60 * 1000)
     return `${d.getUTCDate()}-${MONTHS[d.getUTCMonth()]}`
}

// Server ko'rinishi -> sahifalar ishlatadigan ko'rinish. price: mijoz to'laydigan narx (chegirma bilan), oldPrice: chegirmadan oldingi.
export const toPlan = (p) => {
     const d = p.discount
     return {
          id: p.id,
          months: p.months, // bir kunlik uchun null
          name: p.name,
          note: p.note || (p.months ? `${p.months} oy uchun` : "Bir marta kirish"),
          price: formatMoney(p.effective_price),
          priceNumber: p.effective_price,
          basePrice: p.price,
          oldPrice: d ? formatMoney(p.price) : null,
          discount: d && { percent: String(d.percent).replace(".", ","), amountOff: d.amount_off, until: d.until, untilText: dateText(d.until) },
          featured: p.featured,
          includes: p.includes?.length ? p.includes : [`${p.visit_total} ta kirish`, `${p.valid_days} kun amal qiladi`],
          customIncludes: p.includes ?? [], // egaga: o'zi yozgan qatorlar (bo'sh bo'lsa avtomatik matn chiqadi)
          visitTotal: p.visit_total,
          validDays: p.valid_days,
          active: p.active,
          soldCount: p.sold_count ?? 0,
          discountEnded: Boolean(p.discount_ended),
     }
}

const storeOf = (mode) => (stores[mode] ??= { state: { status: "idle", plans: [], error: null }, listeners: new Set(), promise: null })

const update = (store, patch) => {
     store.state = { ...store.state, ...patch }
     store.listeners.forEach((listener) => listener())
}

// Xato turi: foydalanuvchiga nima deyishni aniqlaydi
const kindOf = (error) => {
     if (!error?.isAxiosError) return "app" // so'rov bajarilgan, lekin javobni qayta ishlashda dastur xatosi chiqdi
     if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") return "timeout"
     if (!error.response) return "network"
     return error.response.status >= 500 ? "server" : "other"
}

// Qisqa texnik izoh: foydalanuvchi ekrandan suratga olib yuborsa, sabab darhol ma'lum bo'ladi
const detailOf = (error) => (error?.response ? `HTTP ${error.response.status}` : [error?.code, error?.name, error?.message].filter(Boolean).join(": ")).slice(0, 120)

// force: ro'yxat bor bo'lsa ham qayta yuklaydi (ega o'zgartirgandan keyin)
export const loadPlans = (mode = "public", force = false) => {
     const store = storeOf(mode)
     if (store.promise) return store.promise
     if (store.state.status === "ready" && !force) return Promise.resolve()

     if (store.state.status !== "ready") update(store, { status: "loading", error: null })
     store.promise = api.get(PATHS[mode], { timeout: 60000 }).then(({ data }) => {
          if (!Array.isArray(data)) throw new TypeError("Javob ro'yxat emas")
          update(store, { status: "ready", plans: data.map(toPlan), error: null })
     })
          .catch((error) => {
               console.error("[plans]", mode, error)
               update(store, { status: store.state.plans.length ? "ready" : "error", error: { kind: kindOf(error), detail: detailOf(error), message: error?.response?.data?.error?.message ?? null } })
          })
          .finally(() => { store.promise = null })
     return store.promise
}

// Ega abonementni o'zgartirgach: ikkala ro'yxat ham eskirdi
export const refreshPlans = async () => {
     await Promise.all(Object.keys(stores).map((mode) => loadPlans(mode, true)))
}

export const usePlans = (mode = "public") => {
     const store = storeOf(mode)
     const state = useSyncExternalStore(
          (listener) => { store.listeners.add(listener); return () => store.listeners.delete(listener) },
          () => store.state,
     )
     const [slow, setSlow] = useState(false)

     useEffect(() => {
          if (state.status === "idle" || state.status === "error") loadPlans(mode)
          // eslint-disable-next-line react-hooks/exhaustive-deps -- yuklash faqat sahifa ochilganda
     }, [mode])

     useEffect(() => {
          if (state.status !== "loading") return undefined
          const timer = setTimeout(() => setSlow(true), SLOW_MS)
          return () => clearTimeout(timer)
     }, [state.status])

     return { ...state, loading: state.status === "idle" || state.status === "loading", slow: slow && state.status === "loading", retry: () => loadPlans(mode, true) }
}
