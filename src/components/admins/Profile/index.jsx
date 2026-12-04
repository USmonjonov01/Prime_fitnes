import { useEffect, useState } from "react"
import { useOutletContext } from "react-router-dom"
import { LinkList, QuickLink, Today } from "./style"
import { Details, Header, LogoutSection, PasswordSection, Section } from "../../ProfileParts"
import { Page } from "../../ProfileParts/style"
import { phoneView } from "../../../utils/format"
import sidebar from "../../../utils/sidebar"
import api from "../../../axios"

// Xodim va ega profili: bugungi holat, ma'lumotlar, tez o'tish, parol va chiqish.
const ROLE_LABEL = { staff: "Xodim", owner: "Zal egasi" }

const LEAD = {
     staff: "Siz xodim sifatida kirishni belgilaysiz, mijoz qo'shasiz va abonement sotasiz.",
     owner: "Siz zal egasisiz: kirim-chiqim, narxlar va xodimlar sizning qo'lingizda.",
}

// Menyudagi bo'limlar nima uchunligi
const ABOUT = {
     "admin-dashboard": "Kirishni belgilash, mijoz qo'shish, abonement sotish",
     "admin-customers": "Mijozlar ro'yxati, abonement va tashriflar tarixi",
     "admin-reports": "Kirim, chiqim va foyda hisobotlari",
     "admin-plans": "Abonement narxlari, chegirmalar",
     "admin-staff": "Xodimlar hisobi",
}

const Profile = () => {
     const outlet = useOutletContext()
     const user = outlet?.user
     const [loaded, setLoaded] = useState(null) // bosh panel hali ochilmagan bo'lsa bugungi raqamlarni o'zimiz olamiz
     const stats = (outlet?.data ?? loaded)?.stats

     // GET /dashboard/admin: bosh paneldagi bilan bir xil ma'lumot
     useEffect(() => {
          if (outlet?.data) return
          let alive = true
          api.get("/dashboard/admin").then((res) => alive && setLoaded(res.data)).catch(() => {}) // bo'lmasa jumla shunchaki ko'rinmaydi
          return () => { alive = false }
     }, [outlet?.data])
     const links = sidebar.filter((item) => item.area === "admin" && item.roles.includes(user?.role) && ABOUT[item.id])

     return <Page>
          <Header user={user} badge={ROLE_LABEL[user?.role]}>{LEAD[user?.role]}</Header>

          {stats && <Today role="status">
               Bugun {stats.visitsToday} ta tashrif belgilandi, {stats.activeMembers} ta faol abonement bor.
               {stats.expiringSoon > 0 ? ` ${stats.expiringSoon} ta abonement 7 kun ichida tugaydi, mijozlarga eslatib qo'ying.` : ""}
          </Today>}

          <Section title="Ma'lumotlarim" hint="Ism va telefon raqamingizni o'zgartirish kerak bo'lsa, zal egasiga ayting.">
               <Details rows={[
                    { label: "Ism va familiya", value: user?.full_name },
                    { label: "Telefon raqami", value: phoneView(user?.phone_number ?? "") },
                    { label: "Lavozim", value: ROLE_LABEL[user?.role] },
               ]} />
          </Section>

          {links.length > 0 && <Section title="Tez o'tish">
               <LinkList>
                    {links.map(({ id, title, path }) => (
                         <li key={id}><QuickLink to={path}><strong>{title}</strong><span>{ABOUT[id]}</span></QuickLink></li>
                    ))}
               </LinkList>
          </Section>}

          <PasswordSection />
          <LogoutSection onLogout={outlet?.onLogout} />
     </Page>
}

export default Profile