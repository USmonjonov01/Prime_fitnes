import { Note, Percent, Retry, State } from "./style"
import { PHONE, PHONE_VIEW } from "../../utils/gym"

// Abonementlar yuklanguncha yoki yuklanmasa nima ko'rinishini hal qiladi. Foydalanuvchini aldamaymiz:
// narx yo'q bo'lsa to'qib yozmaymiz, sababini aytamiz va qayta urinish tugmasini beramiz.
//   <PlansGate plans={usePlans()}>{(list) => ...}</PlansGate>

const ERRORS = {
     network: ["Internetga ulanib bo'lmadi", "Internetingizni tekshirib, qayta urinib ko'ring."],
     timeout: ["Server javob bermadi", "Server uyg'onayotgan bo'lishi mumkin. Bir ozdan keyin qayta urinib ko'ring."],
     server: ["Serverda vaqtincha nosozlik bor", "Birozdan keyin qayta urinib ko'ring."],
     other: ["Narxlarni yuklab bo'lmadi", "Qayta urinib ko'ring."],
     app: ["Narxlarni ko'rsatib bo'lmadi", "Ilovada xatolik chiqdi. Sahifani yangilab ko'ring."],
}

const Call = () => <>Narxlarni bilish uchun qo'ng'iroq qiling: <a href={`tel:${PHONE}`}>{PHONE_VIEW}</a></>

const PlansGate = ({ plans, children }) => {
     if (plans.status === "ready") {
          return plans.plans.length
               ? children(plans.plans)
               : <State role="status"><strong>Hozircha abonementlar e'lon qilinmagan</strong><span><Call />.</span></State>
     }

     if (plans.status === "error") {
          const [title, text] = ERRORS[plans.error?.kind] ?? ERRORS.other
          return <State role="alert">
               <strong>{title}</strong>
               <span>{text}</span>
               {plans.error?.detail && <small>{plans.error.detail}</small>}
               <Retry type="button" onClick={plans.retry}>Qayta urinish</Retry>
               <span><Call />.</span>
          </State>
     }

     return <State role="status" aria-busy="true">
          <strong>Narxlar yuklanmoqda...</strong>
          {plans.slow && <span>Server uyg'onmoqda, bu bir daqiqagacha cho'zilishi mumkin. Sahifani yopmang.</span>}
     </State>
}

// Chegirma izohi: foiz, qachongacha va avvalgi narx
export const DiscountNote = ({ plan }) => plan.discount && <Note>
     <Percent aria-label={`${plan.discount.percent} foiz chegirma`}>−{plan.discount.percent}%</Percent>
     <span>{plan.discount.untilText}gacha</span>
     <span>avval <s>{plan.oldPrice}</s> so'm</span>
</Note>

export default PlansGate