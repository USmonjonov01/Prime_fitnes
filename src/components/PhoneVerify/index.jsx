import { useEffect, useRef, useState } from "react"
import { QRCodeSVG } from "qrcode.react"
import { Badge, Box, Ghost, Head, Hint, Primary, QrBox, Row } from "./style"
import api from "../../axios"
import { botLink } from "../../utils/telegram"

/* ------------------------------------------------------------------------------------------
   TELEFON RAQAMINI TELEGRAM BOT ORQALI TASDIQLASH (xodim ekrani).
   Mijoz botni ochib "Raqamni yuborish" tugmasini bosadi. Telegram raqamni o'zi tasdiqlab yuboradi, bot uni zaldagi
   raqam bilan solishtiradi. Xodim bu yerda ko'rsatma va botga QR havola ko'radi, mijoz tasdiqlashi bilan belgi o'zi o'zgaradi.

   Tasdiqlash majburiy emas: mijozning telefoni yonida bo'lmasa o'tkazib yuboriladi va hech narsa bloklanmaydi.

   customer: { id, phone_number, phone_verified }. Tasdiqlangach onVerified() chaqiriladi (ro'yxatdagi belgini yangilash uchun).
   Holat har 4 soniyada GET /customers/:id dan tekshiriladi (10 daqiqagacha, sahifa ko'rinib turgandagina).
------------------------------------------------------------------------------------------ */

const POLL_MS = 4000
const POLL_FOR_MS = 10 * 60 * 1000

const PhoneVerify = ({ customer, onVerified }) => {
     const [verified, setVerified] = useState(Boolean(customer.phone_verified))
     const [copied, setCopied] = useState(false)
     const onVerifiedRef = useRef(onVerified)
     const link = botLink()

     useEffect(() => { onVerifiedRef.current = onVerified })

     useEffect(() => {
          if (verified) return undefined
          let alive = true
          const check = async () => {
               if (document.visibilityState !== "visible") return
               try {
                    const { data } = await api.get(`/customers/${customer.id}`)
                    if (alive && data.customer?.phone_verified) {
                         setVerified(true)
                         onVerifiedRef.current?.()
                    }
               } catch {
                    // keyingi urinishda qayta tekshiriladi
               }
          }
          const timer = setInterval(check, POLL_MS)
          const stop = setTimeout(() => clearInterval(timer), POLL_FOR_MS)
          return () => { alive = false; clearInterval(timer); clearTimeout(stop) }
     }, [verified, customer.id])

     const copy = async () => {
          try {
               await navigator.clipboard.writeText(link)
               setCopied(true)
               setTimeout(() => setCopied(false), 2000)
          } catch {
               // Nusxalab bo'lmasa havola ko'rinib turibdi: qo'lda nusxalanadi
          }
     }

     if (verified) {
          return <Box $tone="ok" aria-label="Telefon tasdiqlash">
               <Head>
                    <strong>Telefon raqami</strong>
                    <Badge $tone="ok">Tasdiqlangan</Badge>
               </Head>
          </Box>
     }

     return <Box aria-label="Telefon tasdiqlash">
          <Head>
               <strong>Telefon raqamini tasdiqlash</strong>
               <Badge $tone="warn">Tasdiqlanmagan</Badge>
          </Head>

          <Hint>
               Mijoz Telegramda botni ochib, <b>«Raqamni yuborish»</b> tugmasini bosadi. Raqam {customer.phone_number} bo'lgan
               Telegram akkaunt kerak. Tasdiqlansa shu yerda belgi o'zi o'zgaradi.
          </Hint>

          {link
               ? <Row>
                    <QrBox><QRCodeSVG value={link} size={128} level="M" marginSize={0} title="Botni ochish uchun QR kod" /></QrBox>
                    <div>
                         <Row>
                              <Primary as="a" href={link} target="_blank" rel="noreferrer">Botni ochish</Primary>
                              <Ghost type="button" onClick={copy}>{copied ? "Nusxalandi" : "Havolani nusxalash"}</Ghost>
                         </Row>
                         <Hint>{link}</Hint>
                    </div>
               </Row>
               : <Hint>Bot manzili sozlanmagan (.env: VITE_TELEGRAM_BOT). Mijozga botning nomini ayting.</Hint>}

          <Hint>Telefoni yonida bo'lmasa, o'tkazib yuboring: mijoz keyin ham tasdiqlashi mumkin, hech narsa bloklanmaydi.</Hint>
     </Box>
}

export default PhoneVerify
