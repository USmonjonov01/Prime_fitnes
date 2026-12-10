import { useCallback, useEffect, useRef, useState } from "react"
import { Link, useOutletContext } from "react-router-dom"
import { CopyButton, PlanLine } from "./style"
import { Details, Header, Hint, LogoutSection, PasswordSection, Section } from "../../ProfileParts"
import { CodeCard, Page } from "../../ProfileParts/style"
import { PHONE, PHONE_VIEW } from "../../../utils/gym"
import { longDate, phoneView } from "../../../utils/format"
import api from "../../../axios"
import GiftSection from "../GiftSection"

// Mijoz profili: zal kodi, abonement holati, ma'lumotlar, parol va chiqish.
// Ism va telefonni o'zgartirish uchun serverda endpoint yo'q, shuning uchun administratorga murojaat yo'li ko'rsatiladi.
const STATE_TEXT = { active: "Faol", finished: "Tashriflar tugagan", expired: "Muddati o'tgan", cancelled: "Bekor qilingan" }

const Profile = () => {
     const outlet = useOutletContext()
     const user = outlet?.user
     const [loaded, setLoaded] = useState(null) // bosh sahifa hali ochilmagan bo'lsa ma'lumotni o'zimiz olamiz
     const [copied, setCopied] = useState(false)
     const timer = useRef(null)
     const data = loaded ?? outlet?.data // hadiyadan keyin yangilangan ma'lumot (loaded) bosh sahifadagi eskisidan ustun

     // GET /me/dashboard: mijoz faqat o'zini ko'radi (id tokendan olinadi)
     useEffect(() => {
          if (outlet?.data) return
          let alive = true
          api.get("/me/dashboard")
               .then((res) => alive && setLoaded(res.data))
               .catch(() => alive && setLoaded({ failed: true }))
          return () => { alive = false }
     }, [outlet?.data])

     // Hadiya qilingandan keyin abonementdagi tashriflar soni yangilanadi
     const refresh = useCallback(() => api.get("/me/dashboard").then((res) => setLoaded(res.data)).catch(() => {}), [])

     useEffect(() => () => clearTimeout(timer.current), [])

     const copy = async () => {
          try {
               await navigator.clipboard.writeText(user.code)
               setCopied(true)
               clearTimeout(timer.current)
               timer.current = setTimeout(() => setCopied(false), 2000)
          } catch { /* nusxalab bo'lmadi: kod ekranda turibdi, ayta oladi */ }
     }

     const { abonement, profile } = data ?? {}
     const left = abonement ? Math.max(0, abonement.visitTotal - abonement.visitUsed) : 0

     return <Page>
          <Header user={user}>
               Bu sahifada ma'lumotlaringiz va hisobingiz sozlamalari. Zalga kelganda kerak bo'ladigan kodingiz ham shu yerda.
          </Header>

          {user?.code && <Section title="Zal kodingiz" hint="Telefon ishlamay qolsa yoki QR kod o'qilmasa, administratorga shu kodni ayting.">
               <CodeCard>
                    <div><span>Sizning kodingiz</span><strong>{user.code}</strong></div>
                    <CopyButton type="button" onClick={copy} aria-live="polite">{copied ? "Nusxalandi" : "Nusxalash"}</CopyButton>
               </CodeCard>
          </Section>}

          <Section title="Abonementingiz">
               {!data && <Hint role="status">Yuklanmoqda...</Hint>}
               {data?.failed && <Hint role="status">Abonement ma'lumotini hozir olib bo'lmadi. Birozdan keyin sahifani qayta oching.</Hint>}
               {data && !data.failed && (abonement
                    ? <PlanLine>
                         <h3>{abonement.name} · {STATE_TEXT[abonement.state] ?? "Faol"}</h3>
                         <ul>
                              <li><strong>{left}</strong><span>tashrif qoldi</span></li>
                              <li><strong>{abonement.daysLeft}</strong><span>kun qoldi</span></li>
                              <li><strong>{longDate(abonement.endDate)}</strong><span>gacha amal qiladi</span></li>
                         </ul>
                         <Hint><Link to="/client/dashboard">Bosh sahifada</Link> tashriflar tarixi va QR kodingiz bor.</Hint>
                    </PlanLine>
                    : <Hint>
                         Hozircha faol abonementingiz yo'q. Abonementni zalda administratordan olasiz yoki <a href={`tel:${PHONE}`}>{PHONE_VIEW}</a> raqamiga qo'ng'iroq qiling.
                    </Hint>)}
          </Section>

          <GiftSection canGift={abonement?.state === "active" && left > 0} onGifted={refresh} />

          <Section title="Ma'lumotlarim" hint={<>
               Ismingiz yoki telefon raqamingiz noto'g'ri yozilgan bo'lsa, zalda administratorga ayting, u tuzatib beradi
               yoki <a href={`tel:${PHONE}`}>{PHONE_VIEW}</a> raqamiga qo'ng'iroq qiling.
          </>}>
               <Details rows={[
                    { label: "Ism va familiya", value: user?.full_name },
                    {
                         label: "Telefon raqami",
                         value: phoneView(user?.phone_number ?? ""),
                         tag: profile ? (profile.phone_verified ? { text: "Tasdiqlangan", tone: "ok" } : { text: "Tasdiqlanmagan", tone: "warn" }) : null,
                    },
                    {
                         label: "Telegram",
                         value: profile ? (profile.telegram_linked ? "Ulangan" : "Ulanmagan") : "",
                         tag: profile && !profile.telegram_linked ? { text: "Majburiy emas", tone: "idle" } : null,
                    },
               ]} />
          </Section>

          <PasswordSection />
          <LogoutSection onLogout={outlet?.onLogout} />
     </Page>
}

export default Profile