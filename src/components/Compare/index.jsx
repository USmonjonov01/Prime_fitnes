import { useId, useState } from "react"
import {
     Bars, BarFill, BarHead, BarTrack, Best, Calc, CalcLabel, CalcTitle, Note, Slider, SliderScale, Verdict,
} from "../Services/style"
import { Choice, Choices, Figures, Select } from "./style"
import { MONTH_VISIT_LIMIT } from "../../utils/gym"
import { usePlans } from "../../utils/plans"
import PlansGate from "../PlansGate"

// 250000 -> "250 000"
const money = (value) => String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, " ")

const MAX_VISITS = MONTH_VISIT_LIMIT ?? 30

// Abonementning ma'lum oyiga to'g'ri keladigan narx: bir kunlikda tashriflar soniga bog'liq,
// qolganlarida narx qat'iy. Narxlar chegirma bilan (mijoz haqiqatda to'laydigan narx).
const perMonth = (plan, visits, dayPrice) => (plan.months === null ? dayPrice * visits : plan.priceNumber / plan.months)

const PlanSelect = ({ label, value, plans, onChange }) => {
     const id = useId()
     return <Choice>
          <label htmlFor={id}>{label}</label>
          <Select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
               {plans.map(({ id: planId, name }) => <option key={planId} value={planId}>{name}</option>)}
          </Select>
     </Choice>
}

const Calculator = ({ plans }) => {
     // Bir kunlik abonement bo'lmasa (ega arxivga o'tkazgan), uni solishtirib bo'lmaydi: hisob uning narxiga tayanadi
     const dayPrice = plans.find(({ months }) => months === null)?.priceNumber
     const choices = dayPrice ? plans : plans.filter(({ months }) => months !== null)
     const [firstId, setFirstId] = useState(() => (choices.find(({ months }) => months === 1) ?? choices[0]).id)
     const [secondId, setSecondId] = useState(() => (choices.find(({ id, months }) => id !== firstId && months === 3) ?? choices.find(({ id }) => id !== firstId) ?? choices[0]).id)
     const [visits, setVisits] = useState(Math.min(10, MAX_VISITS))
     const inputId = useId()

     const first = choices.find(({ id }) => id === firstId) ?? choices[0]
     const second = choices.find(({ id }) => id === secondId) ?? choices[0]

     // Ikkalasini bir xil muddat uchun solishtiramiz: uzunroq abonement necha oy bo'lsa, shuncha oy uchun.
     const span = Math.max(first.months ?? 1, second.months ?? 1)
     const rows = [first, second].map((plan) => {
          const month = perMonth(plan, visits, dayPrice)
          return { plan, month, visit: month / visits, total: month * span }
     })
     const peak = Math.max(rows[0].total, rows[1].total)
     const difference = Math.abs(rows[0].total - rows[1].total)
     const winner = rows[0].total < rows[1].total ? 0 : rows[1].total < rows[0].total ? 1 : null
     const fill = ((visits - 1) / (MAX_VISITS - 1)) * 100

     return <Calc aria-labelledby={`${inputId}-title`}>
          <CalcTitle id={`${inputId}-title`}>Abonementlarni solishtiring</CalcTitle>

          <Choices>
               <PlanSelect label="Birinchi abonement" value={first.id} plans={choices} onChange={setFirstId} />
               <PlanSelect label="Ikkinchi abonement" value={second.id} plans={choices} onChange={setSecondId} />
          </Choices>

          <CalcLabel htmlFor={inputId}>
               Oyiga necha marta kelasiz?
               <output htmlFor={inputId}>{visits} marta</output>
          </CalcLabel>
          <Slider
               id={inputId}
               type="range"
               min="1"
               max={MAX_VISITS}
               value={visits}
               style={{ "--fill": `${fill}%` }}
               aria-valuetext={`${visits} marta`}
               onChange={(e) => setVisits(Number(e.target.value))}
          />
          <SliderScale aria-hidden="true">
               <span>1</span>
               <span>{MAX_VISITS}</span>
          </SliderScale>

          <Bars>
               {rows.map(({ plan, month, visit, total }, i) => (
                    <div key={i}>
                         <BarHead>
                              <span>
                                   {plan.name}
                                   {winner === i && <Best>Foydaliroq</Best>}
                              </span>
                              <strong>{money(total)} so'm</strong>
                         </BarHead>
                         <BarTrack aria-hidden="true">
                              <BarFill $best={winner === i} style={{ width: `${(total / peak) * 100}%` }} />
                         </BarTrack>
                         <Figures>
                              <span>Oyiga: {money(month)} so'm</span>
                              <span>Bitta tashrif: {money(visit)} so'm</span>
                         </Figures>
                    </div>
               ))}
          </Bars>

          <Verdict role="status">
               {winner === null
                    ? "Ikkalasi bir xil narxda."
                    : `${span} oy davomida ${rows[winner].plan.name.toLowerCase()} abonement ${money(difference)} so'm arzonroq (oyiga taxminan ${money(difference / span)} so'm).`}
          </Verdict>

          <Note style={{ marginTop: "0.5rem" }}>
               Narxlar {span} oy uchun hisoblangan{span > 1 ? ", chunki eng uzun tanlangan abonement shuncha vaqt amal qiladi" : ""}.
               Oyiga {visits} marta kelishingizni nazarda tutadi.
          </Note>
          {MONTH_VISIT_LIMIT !== null && (
               <Note>Bir kunlikdan boshqa abonementlarda oyiga {MONTH_VISIT_LIMIT} martagacha kelish mumkin.</Note>
          )}
     </Calc>
}

// Abonementlar serverdan keladi: yuklanguncha yoki xato bo'lsa PlansGate holatni ko'rsatadi. Kamida ikkita bo'lmasa solishtirib bo'lmaydi.
const Compare = () => {
     const plans = usePlans()
     return <PlansGate plans={plans}>
          {(list) => {
               const usable = list.some(({ months }) => months === null) ? list : list.filter(({ months }) => months !== null)
               return usable.length > 1 ? <Calculator plans={list} /> : null
          }}
     </PlansGate>
}

export default Compare