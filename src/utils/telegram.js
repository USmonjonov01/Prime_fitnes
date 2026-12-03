import { colors } from "./theme"

/* ------------------------------------------------------------------------------------------
   TELEGRAM MINI ILOVA yordamchilari.
   Sayt Telegram ichida ochilganda window.Telegram.WebApp bo'ladi va initData (Telegram imzolagan, serverda tekshiriladigan
   ma'lumot) bo'sh bo'lmaydi. Oddiy brauzerda bu yerdagi hamma narsa "mini ilova emas" holatida jim ishlaydi.
------------------------------------------------------------------------------------------ */

export const getTelegram = () => (typeof window !== "undefined" ? window.Telegram?.WebApp : undefined)
export const getInitData = () => getTelegram()?.initData ?? ""
export const isMiniApp = () => Boolean(getInitData())

// Telefon (Android, iOS) Telegramida: ichki QR skaner va tebranish ishlaydi. Kompyuter versiyasida yo'q.
export const isMobileTelegram = () => isMiniApp() && ["android", "ios"].includes(getTelegram()?.platform)

// Botning foydalanuvchi nomi (@siz). .env: VITE_TELEGRAM_BOT=PrimeFitBot
const BOT = (import.meta.env.VITE_TELEGRAM_BOT ?? "").replace(/^@/, "")
export const botLink = () => (BOT ? `https://t.me/${BOT}` : "")

// Mini ilova ochilganda bir marta: to'liq balandlikka yoyadi, Telegram panellarini sayt rangiga moslaydi,
// pastga surib yopib yuborishni o'chiradi (aks holda ro'yxatni pastga surganda ilova yopilib ketadi).
export function prepareMiniApp() {
     const tg = getTelegram()
     if (!tg || !isMiniApp()) return
     try {
          tg.ready()
          tg.expand()
          tg.setHeaderColor?.(colors.night)
          tg.setBackgroundColor?.(colors.night)
          tg.setBottomBarColor?.(colors.deep)
          tg.disableVerticalSwipes?.()
     } catch {
          // Eski Telegram versiyasida ba'zi usullar yo'q: ilova baribir ishlaydi
     }
}