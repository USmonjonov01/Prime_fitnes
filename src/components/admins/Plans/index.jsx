import { useCallback, useEffect, useRef, useState } from "react"
import { useOutletContext } from "react-router-dom"
import {
     ActionButton, Badges, CardActions, CheckRow, ConfirmText, DangerButton, Dialog, DialogActions, DialogCancel, DialogClose,
     DialogField, DialogForm, DialogHead, DialogInput, DialogSelect, DialogSubmit, DialogTextarea, DiscountLine, Empty, Figure,
     Figures, Hint, Meta, Note, PageHead, PageTitle, Panel, PanelTitle, PlanCard, PlanList, PlanTop, Preview, Price, SmallButton,
     Status,
} from "./style"
import api, { apiMessage } from "../../../axios"
import { NotificationData } from "../../../context/notifications"
import { MoneyInput } from "../../FormattedInput"
import { dateText, refreshPlans, usePlans } from "../../../utils/plans"
import { formatMoney } from "../../../utils/format"

// Abonementlar: ega yangi abonement yaratadi, narx va matnini o'zgartiradi, o'chiradi yoki chegirma qo'yadi.
//   GET    /plans/manage             hammasi (arxivdagilar ham), sotilgan soni bilan
//   POST   /plans                    yangi abonement
//   PATCH  /plans/:id                tahrirlash, active: true bilan arxivdan qaytarish
//   DELETE /plans/:id                sotilmagan: butunlay o'chadi; sotilgan: arxivga o'tadi { result }
//   PUT    /plans/:id/discount       { amount_off, until: "YYYY-MM-DD" }
//   DELETE /plans/:id/discount       chegirmani olib tashlash
// O'zgarish saytdagi (Bosh sahifa, Xizmatlar, Biz haqimizda) narxlarda va sotuv oynasida ko'rinadi. Sotilgan abonementlarga ta'sir qilmaydi.

const ICONS = {
     plus: "M12 5v14M5 12h14",
     close: "M6 6l12 12M18 6L6 18",
}

const Icon = ({ name }) => (
     <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d={ICONS[name]} />
     </svg>
)

const DAY_MS = 24 * 60 * 60 * 1000
const MAX_PRICE = 100_000_000
const MONTH_CHOICES = [["", "Bir kunlik"], ["1", "1 oy"], ["2", "2 oy"], ["3", "3 oy"], ["6", "6 oy"], ["12", "12 oy"]]

const pad = (n) => String(n).padStart(2, "0")
const dayInput = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
// Chegirma tugash vaqti (ISO) -> date inputdagi kun, Toshkent vaqti bilan
const untilInput = (iso) => new Date(new Date(iso).getTime() + 5 * 60 * 60 * 1000).toISOString().slice(0, 10)
const typeText = (months) => (months === null ? "Bir kunlik" : `${months} oy`)
const closeDialog = (e) => e.currentTarget.closest("dialog").close()

const Modal = ({ title, onClose, children }) => {
     const ref = useRef(null)

     useEffect(() => {
          const dialog = ref.current
          if (!dialog.open) dialog.showModal()
          dialog.querySelector("[data-autofocus]")?.focus()
     }, [])

     return <Dialog
          ref={ref}
          aria-labelledby="dialog-title"
          onClose={onClose}
          onClick={(e) => e.target === e.currentTarget && ref.current.close()} // fonni bosish: yopish
     >
          <DialogHead>
               <h2 id="dialog-title">{title}</h2>
               <DialogClose type="button" aria-label="Yopish" onClick={closeDialog}>
                    <Icon name="close" />
               </DialogClose>
          </DialogHead>
          {children}
     </Dialog>
}

// Forma yuborilganda: onSave xato matnini (yoki null) qaytaradi. Xato bo'lsa oyna ochiq qoladi va xato oyna ichida ko'rinadi
// (antd bildirishnomasi <dialog> ning orqasida qolib ketadi).
const useSubmit = (onSave) => {
     const [error, setError] = useState(null)
     const [busy, setBusy] = useState(false)

     const submit = async (e, values) => {
          e.preventDefault()
          const dialog = e.currentTarget.closest("dialog")
          setBusy(true)
          setError(null)
          const failure = await onSave(values)
          setBusy(false)
          if (failure) setError(failure)
          else dialog.close()
     }
     return { error, busy, setError, submit }
}

const FormError = ({ error }) => (error ? <Note role="alert">{error}</Note> : null)

/* ------------------------------ Yaratish va tahrirlash ------------------------------ */

const PlanModal = ({ plan, onClose, onSave }) => {
     const edit = Boolean(plan)
     const { error, busy, setError, submit } = useSubmit(onSave)

     const handleSubmit = (e) => {
          const f = Object.fromEntries(new FormData(e.currentTarget))
          const includes = f.includes.split("\n").map((line) => line.trim()).filter(Boolean)
          if (includes.length > 10) {
               e.preventDefault()
               setError("\"Nimalar kiradi\" ro'yxatida ko'pi bilan 10 qator bo'ladi.")
               return
          }
          const body = {
               name: f.name.trim(),
               price: Number(f.price),
               visit_total: Number(f.visit_total),
               valid_days: Number(f.valid_days),
               note: f.note.trim() || null,
               includes,
               featured: f.featured === "on",
          }
          if (!edit) body.months = f.months === "" ? null : Number(f.months)
          submit(e, body)
     }

     return <Modal title={edit ? "Abonementni tahrirlash" : "Yangi abonement"} onClose={onClose}>
          <DialogForm onSubmit={handleSubmit}>
               <DialogField>
                    <label htmlFor="plan-name">Nomi</label>
                    <DialogInput id="plan-name" name="name" type="text" maxLength={60} defaultValue={plan?.name ?? ""} placeholder="Masalan, Talabalar uchun" autoComplete="off" data-autofocus required />
               </DialogField>
               <DialogField>
                    <label htmlFor="plan-months">Turi</label>
                    {edit
                         ? <DialogInput id="plan-months" type="text" value={typeText(plan.months)} readOnly aria-describedby="plan-months-note" />
                         : <DialogSelect id="plan-months" name="months" defaultValue="1">
                              {MONTH_CHOICES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                         </DialogSelect>}
                    {edit && <small id="plan-months-note">Abonement turini keyin o'zgartirib bo'lmaydi. Kerak bo'lsa yangisini yarating.</small>}
               </DialogField>
               <DialogField>
                    <label htmlFor="plan-price">Narxi, so'm</label>
                    <MoneyInput Input={DialogInput} id="plan-price" name="price" min={1000} max={MAX_PRICE} defaultValue={edit ? String(plan.basePrice) : ""} placeholder="Masalan, 250 000" required />
               </DialogField>
               <DialogField>
                    <label htmlFor="plan-visits">Necha marta kirish mumkin</label>
                    <DialogInput id="plan-visits" name="visit_total" type="number" inputMode="numeric" min="1" max="1000" step="1" defaultValue={edit ? plan.visitTotal : 15} required />
               </DialogField>
               <DialogField>
                    <label htmlFor="plan-days">Necha kun amal qiladi</label>
                    <DialogInput id="plan-days" name="valid_days" type="number" inputMode="numeric" min="1" max="1000" step="1" defaultValue={edit ? plan.validDays : 45} required />
                    <small>Bir kunlik abonement kun oxirigacha amal qiladi, bu raqam unga ta'sir qilmaydi.</small>
               </DialogField>
               <DialogField>
                    <label htmlFor="plan-note">Qisqa izoh</label>
                    <DialogInput id="plan-note" name="note" type="text" maxLength={120} defaultValue={plan?.note ?? ""} placeholder="Masalan, Bir oy uchun" autoComplete="off" />
               </DialogField>
               <DialogField>
                    <label htmlFor="plan-includes">Nimalar kiradi</label>
                    <DialogTextarea id="plan-includes" name="includes" defaultValue={(plan?.customIncludes ?? []).join("\n")} placeholder={"Har qatorga bittadan yozing\nMasalan: Zalning barcha jihozlari"} aria-describedby="plan-includes-note" />
                    <small id="plan-includes-note">Bo'sh qoldirsangiz, saytda kirishlar soni va muddati avtomatik yoziladi.</small>
               </DialogField>
               <CheckRow>
                    <input id="plan-featured" name="featured" type="checkbox" defaultChecked={plan?.featured ?? false} />
                    <label htmlFor="plan-featured">
                         Tavsiya etilgan
                         <small>Saytda ajratib ko'rsatiladi. Faqat bitta abonementda turadi: boshqasiga qo'ysangiz, oldingisidan olinadi.</small>
                    </label>
               </CheckRow>
               <FormError error={error} />
               <DialogActions>
                    <DialogCancel type="button" onClick={closeDialog}>Bekor qilish</DialogCancel>
                    <DialogSubmit type="submit" disabled={busy}>{busy ? "Saqlanmoqda..." : edit ? "Saqlash" : "Abonement yaratish"}</DialogSubmit>
               </DialogActions>
          </DialogForm>
     </Modal>
}

/* ------------------------------ Chegirma ------------------------------ */

const DiscountModal = ({ plan, onClose, onSave, onRemove }) => {
     const current = plan.discount
     const [off, setOff] = useState(current ? String(current.amountOff) : "")
     const [until, setUntil] = useState(current ? untilInput(current.until) : "")
     const { error, busy, setError, submit } = useSubmit(onSave)
     const [removing, setRemoving] = useState(false)

     const amount = Number(off)
     const valid = amount >= 1 && amount < plan.basePrice
     const percent = valid ? Math.round((amount / plan.basePrice) * 1000) / 10 : 0
     const today = new Date()
     const min = dayInput(today)
     const max = dayInput(new Date(today.getTime() + 365 * DAY_MS))

     const remove = async (e) => {
          const dialog = e.currentTarget.closest("dialog")
          setRemoving(true)
          const failure = await onRemove()
          setRemoving(false)
          if (failure) setError(failure)
          else dialog.close()
     }

     return <Modal title={current ? "Chegirmani o'zgartirish" : "Chegirma qo'yish"} onClose={onClose}>
          <DialogForm onSubmit={(e) => submit(e, { amount_off: amount, until })}>
               <ConfirmText><strong>{plan.name}</strong>: hozirgi asl narx {formatMoney(String(plan.basePrice))} so'm.</ConfirmText>
               <DialogField>
                    <label htmlFor="discount-off">Narx necha so'm kamaysin</label>
                    <MoneyInput Input={DialogInput} id="discount-off" name="amount_off" max={plan.basePrice - 1} defaultValue={off} onValue={setOff} placeholder="Masalan, 50 000" data-autofocus required />
               </DialogField>
               <DialogField>
                    <label htmlFor="discount-until">Chegirma oxirgi kuni</label>
                    <DialogInput id="discount-until" name="until" type="date" min={min} max={max} value={until} onChange={(e) => setUntil(e.target.value)} required />
                    <small>Shu kunning oxirigacha amal qiladi, keyin narx o'zi asl holiga qaytadi.</small>
               </DialogField>

               <Preview aria-live="polite">
                    {valid
                         ? <>
                              <strong>Yangi narx: {formatMoney(String(plan.basePrice - amount))} so'm</strong>
                              <span>Asl narxdan {formatMoney(String(amount))} so'm arzon: bu {String(percent).replace(".", ",")}% chegirma.</span>
                              <span>{until ? `${dateText(`${until}T12:00:00+05:00`)} oxirigacha amal qiladi.` : "Tugash kunini tanlang."}</span>
                              <span>Sayt va sotuv oynasida shu narx chiqadi.</span>
                         </>
                         : <span>Chegirma summasini yozing: yangi narx va foiz shu yerda ko'rinadi.</span>}
               </Preview>

               <FormError error={error} />
               <DialogActions>
                    {current && <DangerButton type="button" disabled={busy || removing} onClick={remove}>{removing ? "Olib tashlanmoqda..." : "Chegirmani olib tashlash"}</DangerButton>}
                    <DialogCancel type="button" onClick={closeDialog}>Bekor qilish</DialogCancel>
                    <DialogSubmit type="submit" disabled={busy || removing || !valid || !until}>{busy ? "Saqlanmoqda..." : current ? "Yangilash" : "Chegirmani qo'yish"}</DialogSubmit>
               </DialogActions>
          </DialogForm>
     </Modal>
}

/* ------------------------------ O'chirish ------------------------------ */

const DeleteModal = ({ plan, onClose, onConfirm }) => {
     const { error, busy, submit } = useSubmit(onConfirm)
     const sold = plan.soldCount > 0

     return <Modal title={sold ? "Abonementni arxivga o'tkazish" : "Abonementni o'chirish"} onClose={onClose}>
          <DialogForm onSubmit={(e) => submit(e)}>
               <ConfirmText>
                    {sold
                         ? <><strong>{plan.name}</strong> {plan.soldCount} marta sotilgan, shuning uchun butunlay o'chirib bo'lmaydi. U arxivga o'tadi: saytda va sotuv oynasida ko'rinmaydi, mijozlarning sotib olgan abonementlari esa o'zgarmaydi. Keyin xohlasangiz qayta faollashtirishingiz mumkin.</>
                         : <><strong>{plan.name}</strong> butunlay o'chiriladi. Buni qaytarib bo'lmaydi.</>}
               </ConfirmText>
               <FormError error={error} />
               <DialogActions>
                    <DialogCancel type="button" data-autofocus onClick={closeDialog}>Yo'q, qaytish</DialogCancel>
                    <DangerButton type="submit" disabled={busy}>{busy ? "Bajarilmoqda..." : sold ? "Arxivga o'tkazish" : "O'chirish"}</DangerButton>
               </DialogActions>
          </DialogForm>
     </Modal>
}

/* ------------------------------ Sahifa ------------------------------ */

const PlanItem = ({ plan, onEdit, onDiscount, onDelete, onRestore }) => (
     <PlanCard $featured={plan.featured && plan.active} $archived={!plan.active}>
          <PlanTop>
               <h3>{plan.name}</h3>
               <Badges>
                    {plan.featured && plan.active && <Status $tone="ok">Tavsiya etilgan</Status>}
                    {!plan.active && <Status $tone="neutral">Arxivda</Status>}
                    {plan.discount && <Status $tone="warn">−{plan.discount.percent}% chegirma</Status>}
                    {plan.discountEnded && <Status $tone="neutral">Chegirma tugagan</Status>}
               </Badges>
          </PlanTop>

          <Price>
               <strong>{plan.price}</strong>
               <span>so'm</span>
               {plan.discount && <s>{plan.oldPrice} so'm</s>}
          </Price>
          {plan.discount && <DiscountLine>{plan.discount.untilText} oxirigacha amal qiladi</DiscountLine>}

          <Meta>
               <div><dt>Turi</dt><dd>{typeText(plan.months)}</dd></div>
               <div><dt>Kirishlar</dt><dd>{plan.visitTotal} ta</dd></div>
               <div><dt>Muddat</dt><dd>{plan.months === null ? "1 kun" : `${plan.validDays} kun`}</dd></div>
          </Meta>
          <Hint>
               {plan.note}
               {plan.note ? " · " : ""}
               Sotilgan: {plan.soldCount} ta
          </Hint>

          <CardActions>
               <SmallButton type="button" onClick={() => onEdit(plan)}>Tahrirlash</SmallButton>
               {plan.active
                    ? <>
                         <SmallButton type="button" onClick={() => onDiscount(plan)}>{plan.discount ? "Chegirmani o'zgartirish" : "Chegirma qo'yish"}</SmallButton>
                         <SmallButton type="button" $danger onClick={() => onDelete(plan)}>{plan.soldCount > 0 ? "Arxivga o'tkazish" : "O'chirish"}</SmallButton>
                    </>
                    : <>
                         <SmallButton type="button" onClick={() => onRestore(plan)}>Qayta faollashtirish</SmallButton>
                         {plan.soldCount === 0 && <SmallButton type="button" $danger onClick={() => onDelete(plan)}>O'chirish</SmallButton>}
                         {plan.soldCount > 0 && <Hint>Sotilganligi uchun o'chirib bo'lmaydi: mijozlar tarixi saqlanishi kerak, shuning uchun u arxivga o'tadi.</Hint>}
                    </>}
          </CardActions>
     </PlanCard>
)

const OwnerPlans = () => {
     const [, notify] = NotificationData()
     const plans = usePlans("all")
     const [modal, setModal] = useState(null) // { type: "plan" | "discount" | "delete", plan? }
     const [flash, setFlash] = useState("")

     const list = plans.plans
     const active = list.filter((p) => p.active)  
     const withDiscount = active.filter((p) => p.discount)
     const archived = list.filter((p) => !p.active)
     const top = [...list].sort((a, b) => b.soldCount - a.soldCount)[0]

     // So'rov + bildirishnoma + ro'yxatni yangilash. Modal uchun: xato matnini qaytaradi (yoki null)
     const mutate = useCallback(async (entity, method, request) => {
          notify({ type: `${method}_pending`, payload: { entity } })
          try {
               const { data } = await request()
               await refreshPlans()
               notify({ type: `${method}_success`, payload: { entity } })
               return { data }
          } catch (error) {
               notify({ type: `${method}_error`, payload: { entity, error } })
               return { failure: apiMessage(error, "Saqlab bo'lmadi. Qayta urinib ko'ring.") }
          }
     }, [notify])

     const savePlan = async (body) => {
          const { plan } = modal
          const { failure } = plan
               ? await mutate("Abonement", "PUT", () => api.patch(`/plans/${plan.id}`, body))
               : await mutate("Abonement", "POST", () => api.post("/plans", body))
          if (!failure) setFlash("")
          return failure ?? null
     }

     const saveDiscount = async (body) => (await mutate("Chegirma", "PUT", () => api.put(`/plans/${modal.plan.id}/discount`, body))).failure ?? null
     const removeDiscount = async () => (await mutate("Chegirma", "DELETE", () => api.delete(`/plans/${modal.plan.id}/discount`))).failure ?? null

     const confirmDelete = async () => {
          const { plan } = modal
          const { data, failure } = await mutate("Abonement", "DELETE", () => api.delete(`/plans/${plan.id}`))
          if (failure) return failure
          setFlash(data.result === "archived" ? `«${plan.name}» arxivga o'tkazildi: saytda va sotuv oynasida ko'rinmaydi.` : `«${plan.name}» o'chirildi.`)
          return null
     }

     const restore = async (plan) => {
          const { failure } = await mutate("Abonement", "PUT", () => api.patch(`/plans/${plan.id}`, { active: true }))
          setFlash(failure ? "" : `«${plan.name}» qayta faollashtirildi.`)
     }

         if (plans.status === "error") {
          return <Empty>
               <h2>Abonementlarni yuklab bo'lmadi</h2>
               <p>{plans.error?.kind === "timeout" ? "Server javob bermadi. U uyg'onayotgan bo'lishi mumkin." : "Internetni tekshirib, qayta urinib ko'ring."}</p>
               {plans.error?.detail && <small>{plans.error.detail}</small>}
               <ActionButton type="button" onClick={plans.retry}>Qayta yuklash</ActionButton>
          </Empty>
     }

     return <>
          <PageHead>
               <PageTitle>Abonementlar</PageTitle>
               <ActionButton type="button" onClick={() => setModal({ type: "plan", plan: null })}>
                    <Icon name="plus" /> Yangi abonement
               </ActionButton>
          </PageHead>

          <Figures aria-label="Abonementlar ko'rsatkichlari">
               <Figure><strong>{active.length}</strong><span>Sotuvdagi abonementlar</span></Figure>
               <Figure $warn={withDiscount.length > 0}><strong>{withDiscount.length}</strong><span>Chegirmada</span></Figure>
               <Figure><strong>{archived.length}</strong><span>Arxivda</span></Figure>
          </Figures>

          <Hint>
               Bu yerdagi narxlar saytning Bosh sahifa, Xizmatlar va Biz haqimizda sahifalarida hamda abonement sotish oynasida ko'rinadi.
               O'zgartirish allaqachon sotilgan abonementlarga ta'sir qilmaydi.
               {top && top.soldCount > 0 ? ` Eng ko'p sotilgan: ${top.name} (${top.soldCount} ta).` : ""}
          </Hint>
          {flash && <Note role="status">{flash}</Note>}

          <Panel aria-labelledby="plans-title">
               <PanelTitle id="plans-title">Barcha abonementlar</PanelTitle>
               {plans.loading
                    ? <Hint role="status">Abonementlar yuklanmoqda...{plans.slow ? " Server uyg'onmoqda, bir daqiqagacha kutish mumkin." : ""}</Hint>
                    : list.length === 0
                         ? <Empty>
                              <h2>Hali abonement yo'q</h2>
                              <p>«Yangi abonement» tugmasi bilan birinchisini yarating.</p>
                         </Empty>
                         : <PlanList>
                              {list.map((plan) => (
                                   <PlanItem
                                        key={plan.id}
                                        plan={plan}
                                        onEdit={(p) => setModal({ type: "plan", plan: p })}
                                        onDiscount={(p) => setModal({ type: "discount", plan: p })}
                                        onDelete={(p) => setModal({ type: "delete", plan: p })}
                                        onRestore={restore}
                                   />
                              ))}
                         </PlanList>}
          </Panel>

          {modal?.type === "plan" && <PlanModal key={modal.plan?.id ?? "new"} plan={modal.plan} onClose={() => setModal(null)} onSave={savePlan} />}
          {modal?.type === "discount" && <DiscountModal key={modal.plan.id} plan={modal.plan} onClose={() => setModal(null)} onSave={saveDiscount} onRemove={removeDiscount} />}
          {modal?.type === "delete" && <DeleteModal key={modal.plan.id} plan={modal.plan} onClose={() => setModal(null)} onConfirm={confirmDelete} />}
     </>
}

// Abonementlarni faqat ega boshqaradi. Menyuda xodimga ko'rinmaydi; manzilni qo'lda yozsa shu yerda to'xtaydi
// (bu faqat interfeys himoyasi, haqiqiy himoya backendda).
const Plans = () => {
     const outlet = useOutletContext()
     if (outlet?.user?.role !== "owner") {
          return <Empty>
               <h2>Bu bo'lim faqat ega uchun</h2>
               <p>Abonementlarni boshqarish uchun ega sifatida kiring.</p>
          </Empty>
     }
     return <OwnerPlans />
}

export default Plans