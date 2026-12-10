import { useCallback, useEffect, useRef, useState } from "react"
import { Section } from "../../ProfileParts"
import {
     Actions, Body, CloseButton, Counters, Dialog, DialogHead, ErrorText, Field, GiftAction, GiftButton, History,
     Input, Note, Primary, Receiver, Secondary,
} from "./style"
import api from "../../../axios"

// Mijozdan mijozga hadiya: o'z abonementimdan 1 tashrifni boshqa mijozga (kod bo'yicha) berish.
//   GET  /me/gifts              bugungi hisob va oxirgi hadiyalar
//   GET  /me/gifts/lookup?code  kod egasi (to'liq ism emas, "Azizbek U." ko'rinishida)
//   POST /me/gifts { code }     hadiya qilish
// Server hamma qoidani o'zi tekshiradi (limit, faol abonement), bu yerda faqat tushunarli xabar ko'rsatiladi.

const MONTHS = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"]
const shortDate = (iso) => {
     const date = new Date(iso)
     return Number.isNaN(date.getTime()) ? "" : `${date.getDate()}-${MONTHS[date.getMonth()]}`
}
const messageOf = (error) => error?.response?.data?.error?.message ?? "Hozir bajarib bo'lmadi. Birozdan keyin qayta urinib ko'ring."

const GiftModal = ({ onClose, onDone }) => {
     const ref = useRef(null)
     const [code, setCode] = useState("")
     const [found, setFound] = useState(null) // { code, name }
     const [sent, setSent] = useState(null) // POST javobi
     const [error, setError] = useState("")
     const [busy, setBusy] = useState(false)

     useEffect(() => {
          const dialog = ref.current
          if (!dialog.open) dialog.showModal()
          dialog.querySelector("[data-autofocus]")?.focus()
     }, [])

     const close = () => ref.current.close()

     const lookup = async (e) => {
          e.preventDefault()
          if (busy) return
          setBusy(true)
          setError("")
          try {
               const { data } = await api.get("/me/gifts/lookup", { params: { code: code.trim() } })
               setFound(data)
          } catch (err) {
               setError(messageOf(err))
          } finally {
               setBusy(false)
          }
     }

     const send = async () => {
          if (busy) return // ikki marta bosilsa ikki so'rov ketmasin
          setBusy(true)
          setError("")
          try {
               const { data } = await api.post("/me/gifts", { code: found.code })
               setSent(data)
               onDone()
          } catch (err) {
               setError(messageOf(err))
          } finally {
               setBusy(false)
          }
     }

     return <Dialog
          ref={ref}
          aria-labelledby="gift-title"
          onClose={onClose}
          onClick={(e) => e.target === e.currentTarget && close()} // fonni bosish: yopish
     >
          <DialogHead>
               <h2 id="gift-title">Abonement hadiya qilish</h2>
               <CloseButton type="button" aria-label="Yopish" onClick={close}>×</CloseButton>
          </DialogHead>

          {sent
               ? <Body>
                    <Receiver>
                         <span>Hadiya yuborildi</span>
                         <strong>{sent.to.name} · kod {sent.to.code}</strong>
                    </Receiver>
                    <Note>
                         Sizda {sent.visits_left} ta tashrif qoldi. Mijozga 1 kunlik abonement berildi, u {shortDate(sent.valid_until)} gacha amal qiladi.
                    </Note>
                    <Actions>
                         <Primary type="button" data-autofocus onClick={close}>Tushundim</Primary>
                    </Actions>
               </Body>
               : found
                    ? <Body>
                         <Receiver>
                              <span>Hadiya oluvchi</span>
                              <strong>{found.name} · kod {found.code}</strong>
                         </Receiver>
                         <Note>
                              Abonementingizdan 1 ta tashrif ayriladi, bu mijozga esa 1 kunlik abonement beriladi. Hadiyani qaytarib bo'lmaydi.
                         </Note>
                         {error && <ErrorText role="alert">{error}</ErrorText>}
                         <Actions>
                              <Secondary type="button" disabled={busy} onClick={() => { setFound(null); setError("") }}>Orqaga</Secondary>
                              <Primary type="button" data-autofocus disabled={busy} onClick={send}>{busy ? "Yuborilmoqda..." : "Hadiya qilish"}</Primary>
                         </Actions>
                    </Body>
                    : <Body as="form" onSubmit={lookup}>
                         <Field>
                              <label htmlFor="gift-code">Mijoz kodi</label>
                              <Input
                                   id="gift-code"
                                   value={code}
                                   onChange={(e) => { setCode(e.target.value); setError("") }}
                                   inputMode="numeric"
                                   autoComplete="off"
                                   maxLength={20}
                                   placeholder="Masalan, 003"
                                   data-autofocus
                                   required
                              />
                              <small>Hadiya olmoqchi bo'lgan mijozning zal kodi. Uni o'sha mijoz profilidan ko'rishi mumkin.</small>
                         </Field>
                         {error && <ErrorText role="alert">{error}</ErrorText>}
                         <Actions>
                              <Secondary type="button" onClick={close}>Bekor qilish</Secondary>
                              <Primary type="submit" disabled={busy || !code.trim()}>{busy ? "Tekshirilmoqda..." : "Tekshirish"}</Primary>
                         </Actions>
                    </Body>}
     </Dialog>
}

// canGift: faol abonement bor (server baribir tekshiradi). onGifted: hadiyadan keyin abonement ma'lumotini yangilash
const GiftSection = ({ canGift, onGifted }) => {
     const [info, setInfo] = useState(null) // null: yuklanmoqda, { failed: true }: xato
     const [open, setOpen] = useState(false)

     const refresh = useCallback(
          () => api.get("/me/gifts").then((res) => setInfo(res.data)).catch(() => setInfo((prev) => prev ?? { failed: true })),
          [],
     )

     useEffect(() => {
          let alive = true
          api.get("/me/gifts")
               .then((res) => alive && setInfo(res.data))
               .catch(() => alive && setInfo({ failed: true }))
          return () => { alive = false }
     }, [])

     const handleDone = () => {
          refresh()
          onGifted?.()
     }

     const reachedLimit = info && !info.failed && info.given_today >= info.limit

     return <Section title="Abonement hadiya qilish" hint="Do'stingiz uchun o'z abonementingizdan 1 kun hadiya qiling: zalda administratordan hech narsa so'ramaysiz.">
          {info?.failed && <Note role="status">Hadiya ma'lumotini hozir olib bo'lmadi. Birozdan keyin sahifani qayta oching.</Note>}

          {info && !info.failed && <>
               <Counters aria-label="Bugungi hadiyalar">
                    <li><strong>{info.given_today} / {info.limit}</strong><span>bugun hadiya qildingiz</span></li>
                    <li><strong>{info.received_today} / {info.limit}</strong><span>bugun hadiya oldingiz</span></li>
               </Counters>

               <GiftAction>
                    <GiftButton type="button" disabled={!canGift || reachedLimit} onClick={() => setOpen(true)}>Abonement hadiya qilish</GiftButton>
                    {!canGift && <Note>Hadiya qilish uchun faol abonementingiz va kamida 1 ta tashrifingiz bo'lishi kerak.</Note>}
                    {canGift && reachedLimit && <Note>Bugungi hadiya limitingiz tugadi. Ertaga qayta urinib ko'ring.</Note>}
               </GiftAction>

               {info.items.length > 0 && <History aria-label="Oxirgi hadiyalar">
                    {info.items.slice(0, 5).map((g) => (
                         <li key={g.id}>
                              <span>{g.direction === "given" ? `${g.other.name} (${g.other.code}) ga hadiya qildingiz` : `${g.other.name} (${g.other.code}) sizga hadiya qildi`}</span>
                              <time dateTime={g.at}>{shortDate(g.at)}</time>
                         </li>
                    ))}
               </History>}
          </>}

          {!info && <Note role="status">Yuklanmoqda...</Note>}

          {open && <GiftModal onClose={() => setOpen(false)} onDone={handleDone} />}
     </Section>
}

export default GiftSection
