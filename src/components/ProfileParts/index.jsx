import { useId, useRef, useState } from "react"
import { Badge, Block, BlockHint, BlockTitle, Button, DetailList, Field, Flash, Form, FormError, Hero, Input, Row, Tag, TextButton } from "./style"
import { NotificationData } from "../../context/notifications"
import api, { apiMessage, setAccessToken } from "../../axios"

// Admin va mijoz profili uchun umumiy qismlar. Sahifaga xos narsalar (kod, abonement, tez o'tish) o'z papkasida qoladi.

const MIN_PASSWORD = 6 // serverdagi qoida bilan bir xil

// Kunning qaysi vaqtiga qarab salom
const greeting = (now = new Date()) => {
     const hour = now.getHours()
     if (hour < 5) return "Xayrli tun"
     if (hour < 11) return "Xayrli tong"
     if (hour < 17) return "Xayrli kun"
     if (hour < 22) return "Xayrli kech"
     return "Xayrli tun"
}

/* ------------------------------ Salomlashish ------------------------------ */

export const Header = ({ user, badge, children }) => {
     const firstName = user?.full_name?.split(" ")[0]
     return <Hero>
          {badge && <Badge>{badge}</Badge>}
          <h1>{greeting()}{firstName ? `, ${firstName}` : ""}</h1>
          {children && <p>{children}</p>}
     </Hero>
}

/* ------------------------------ Bo'lim va ma'lumotlar ro'yxati ------------------------------ */

export const Section = ({ title, hint, children }) => {
     const id = useId()
     return <Block aria-labelledby={id}>
          <BlockTitle id={id}>{title}</BlockTitle>
          {hint && <BlockHint>{hint}</BlockHint>}
          {children}
     </Block>
}

// rows: [{ label, value, tag?: { text, tone: "ok" | "warn" | "idle" } }]
export const Details = ({ rows }) => (
     <DetailList>
          {rows.filter((row) => row.value).map(({ label, value, tag }) => (
               <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}{tag && <Tag $tone={tag.tone}>{tag.text}</Tag>}</dd>
               </div>
          ))}
     </DetailList>
)

export { BlockHint as Hint, Button, Row }

/* ------------------------------ Parolni almashtirish ------------------------------ */
// POST /auth/change-password { current_password, new_password }: javobda yangi access token keladi,
// boshqa qurilmalardagi sessiyalar serverda yopiladi.

export const PasswordSection = () => {
     const [, notify] = NotificationData()
     const formRef = useRef(null)
     const [open, setOpen] = useState(false)
     const [visible, setVisible] = useState(false)
     const [saving, setSaving] = useState(false)
     const [error, setError] = useState("")
     const [done, setDone] = useState(false)
     const ids = { current: useId(), next: useId(), repeat: useId() }

     const close = () => {
          setOpen(false)
          setError("")
          setVisible(false)
     }

     const submit = async (e) => {
          e.preventDefault()
          if (saving) return // ikki marta bosilsa ikkinchi so'rov ketmasin
          const form = new FormData(formRef.current)
          const current = String(form.get("current"))
          const next = String(form.get("next")).trim()
          const repeat = String(form.get("repeat")).trim()

          if (!current) return setError("Joriy parolingizni yozing.")
          if (next.length < MIN_PASSWORD) return setError(`Yangi parol kamida ${MIN_PASSWORD} ta belgidan iborat bo'lsin.`)
          if (next !== repeat) return setError("Yangi parol ikki joyda bir xil emas.")
          if (next === current) return setError("Yangi parol eskisidan farq qilsin.")

          const entity = "Parol"
          setSaving(true)
          setError("")
          notify({ type: "PUT_pending", payload: { entity } })
          try {
               const { data } = await api.post("/auth/change-password", { current_password: current, new_password: next })
               setAccessToken(data.access_token)
               notify({ type: "PUT_success", payload: { entity } })
               setDone(true)
               close()
          } catch (err) {
               notify({ type: "PUT_error", payload: { entity, error: err } })
               setError(apiMessage(err, "Parolni almashtirib bo'lmadi. Birozdan keyin qayta urinib ko'ring."))
          } finally {
               setSaving(false)
          }
     }

     return <Section title="Xavfsizlik" hint={open ? null : "Parolingizni boshqa birov bilib qolgan bo'lsa yoki uzoq vaqt almashtirmagan bo'lsangiz, yangilab qo'ying."}>
          {done && !open && <Flash role="status">Parolingiz almashtirildi. Boshqa qurilmalarda qaytadan kirishingiz kerak bo'ladi.</Flash>}

          {!open
               ? <Row><Button type="button" onClick={() => { setDone(false); setOpen(true) }}>Parolni almashtirish</Button></Row>
               : <Form ref={formRef} onSubmit={submit} noValidate>
                    <Field>
                         <label htmlFor={ids.current}>Joriy parol</label>
                         <Input id={ids.current} name="current" type={visible ? "text" : "password"} autoComplete="current-password" autoFocus />
                    </Field>
                    <Field>
                         <label htmlFor={ids.next}>Yangi parol</label>
                         <Input id={ids.next} name="next" type={visible ? "text" : "password"} autoComplete="new-password" />
                         <small>Kamida {MIN_PASSWORD} ta belgi. O'zingiz eslab qoladigan parol tanlang.</small>
                    </Field>
                    <Field>
                         <label htmlFor={ids.repeat}>Yangi parolni takrorlang</label>
                         <Input id={ids.repeat} name="repeat" type={visible ? "text" : "password"} autoComplete="new-password" />
                    </Field>
                    <TextButton type="button" aria-pressed={visible} onClick={() => setVisible((v) => !v)}>
                         {visible ? "Parollarni yashirish" : "Parollarni ko'rsatish"}
                    </TextButton>

                    {error && <FormError role="alert">{error}</FormError>}

                    <Row>
                         <Button type="submit" $primary disabled={saving}>{saving ? "Saqlanmoqda..." : "Saqlash"}</Button>
                         <Button type="button" onClick={close} disabled={saving}>Bekor qilish</Button>
                    </Row>
               </Form>}
     </Section>
}

/* ------------------------------ Chiqish ------------------------------ */
// onLogout root dan keladi (Outlet context). Berilmasa tugma ko'rinmaydi: Sidebar dagi chiqish tugmasi ishlayveradi.
export const LogoutSection = ({ onLogout }) => {
     const [busy, setBusy] = useState(false)
     if (!onLogout) return null

     return <Section title="Hisobdan chiqish" hint="Boshqa odam bilan umumiy telefon yoki kompyuterdan foydalansangiz, ish tugagach chiqib keting.">
          <Row>
               <Button type="button" $danger disabled={busy} onClick={async () => { setBusy(true); await onLogout() }}>
                    {busy ? "Chiqilmoqda..." : "Tizimdan chiqish"}
               </Button>
          </Row>
     </Section>
}