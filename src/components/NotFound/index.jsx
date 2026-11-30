import { useEffect, useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { Actions, Bar, Card, Figure, GhostLink, Lead, Page, Path, Plate, PrimaryLink, Redirect, Stop, TextButton, Title } from "./style"
import { getAccessToken, refreshSession } from "../../axios"
import { homeOf } from "../../utils/sidebar"

// Topilmagan sahifa (404). Foydalanuvchini holatiga qarab to'g'ri joyga qaytaradi:
//   kirmagan (userData yo'q yoki sessiya tugagan): /home, yonida /login tugmasi
//   admin yoki xodim: /admin/dashboard
//   mijoz: /client/dashboard
// Access token xotirada turadi va sahifa yangilansa yo'qoladi. userData bor-u token yo'q bo'lsa,
// cookie dagi refresh token bilan jimgina tiklab ko'riladi: tiklanmasa foydalanuvchi kirmagan hisoblanadi.
// Bir necha soniyadan keyin avtomatik o'tadi; "To'xtatish" bilan bekor qilinadi.

const REDIRECT_SEC = 10

const readRole = () => {
     try {
          const role = JSON.parse(localStorage.getItem("userData"))?.role
          return homeOf(role) ? role : null // noma'lum rol: kirmagan hisoblanadi
     } catch {
          return null // buzilgan yozuv
     }
}

// Rolga qarab: qayerga, tugmadagi matn va "... o'tiladi" gapi uchun joy nomi
const targetOf = (role) => {
     if (role === "customer") return { to: homeOf(role), label: "Shaxsiy kabinetga qaytish", where: "shaxsiy kabinetga" }
     if (role) return { to: homeOf(role), label: "Boshqaruv paneliga qaytish", where: "boshqaruv paneliga" }
     return { to: "/home", label: "Bosh sahifaga o'tish", where: "bosh sahifaga" }
}

const NotFound = () => {
     const { pathname } = useLocation()
     const navigate = useNavigate()
     const [role, setRole] = useState(readRole)
     const [checking, setChecking] = useState(() => Boolean(readRole()) && !getAccessToken())
     const [left, setLeft] = useState(REDIRECT_SEC)
     const [stopped, setStopped] = useState(false)
     const [canGoBack] = useState(() => (window.history.state?.idx ?? 0) > 0)
     const target = targetOf(role)

     useEffect(() => {
          const previous = document.title
          document.title = "Sahifa topilmadi | Gym Prime Fit"
          return () => { document.title = previous }
     }, [])

     // Sessiyani tekshirish: faqat userData bor-u token yo'q bo'lganda
     useEffect(() => {
          if (!checking) return undefined
          let alive = true
          refreshSession()
               .catch(() => {
                    localStorage.removeItem("userData")
                    if (alive) setRole(null)
               })
               .finally(() => { if (alive) setChecking(false) })
          return () => { alive = false }
     }, [checking])

     // Avtomatik o'tish: sessiya aniqlangach sanaydi
     useEffect(() => {
          if (checking || stopped) return undefined
          if (left <= 0) {
               navigate(target.to, { replace: true })
               return undefined
          }
          const timer = setTimeout(() => setLeft((n) => n - 1), 1000)
          return () => clearTimeout(timer)
     }, [checking, stopped, left, target.to, navigate])

     return <Page>
          <Card>
               <Figure aria-hidden="true">4<Plate />4</Figure>
               <Title>Sahifa topilmadi</Title>
               <Lead>Siz izlagan sahifa mavjud emas yoki boshqa joyga ko'chirilgan. Manzilni tekshiring yoki pastdagi tugma bilan qaytib keting.</Lead>
               <Path>Manzil: <code>{pathname}</code></Path>

               {checking
                    ? <Lead role="status">Hisobingiz tekshirilmoqda...</Lead>
                    : <>
                         <Actions>
                              <PrimaryLink to={target.to} replace>{target.label}</PrimaryLink>
                              {!role && <GhostLink to="/login">Tizimga kirish</GhostLink>}
                              {canGoBack && <TextButton type="button" onClick={() => navigate(-1)}>Orqaga qaytish</TextButton>}
                         </Actions>

                         <Redirect>
                              {stopped
                                   ? <span>Avtomatik o'tish to'xtatildi.</span>
                                   : <>
                                        <span>{left} soniyadan keyin {target.where} o'tiladi.</span>
                                        <Bar aria-hidden="true" $left={left / REDIRECT_SEC} />
                                        <Stop type="button" onClick={() => setStopped(true)}>O'tishni to'xtatish</Stop>
                                   </>}
                         </Redirect>
                    </>}
          </Card>
     </Page>
}

export default NotFound