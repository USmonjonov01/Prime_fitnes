import { useEffect, useId, useLayoutEffect, useRef, useState } from "react"
import { Words } from "./style"
import {
     PHONE_LENGTH, PHONE_PREFIX, caretAfter, formatMoney, formatPhone, moneyWords, parseMoney, phoneRest, phoneValue,
} from "../../utils/format"

// Formatlab yozadigan inputlar. Foydalanuvchi chiroyli matnni ko'radi, formaga esa toza qiymat tushadi:
// ko'rinadigan input nomsiz, nomli yashirin input toza qiymatni olib yuradi. Shuning uchun FormData(form) o'zgarishsiz ishlaydi.
// Input: sahifaning o'z styled inputi (masalan, DialogInput). Berilmasa oddiy <input>.

// Qo'yilgan matn formatlangach kursor o'z o'rniga qaytariladi (aks holda har harfda oxiriga sakraydi)
const useCaret = (ref) => {
     const caret = useRef(null)
     useLayoutEffect(() => {
          if (caret.current !== null && ref.current === document.activeElement) ref.current.setSelectionRange(caret.current, caret.current)
          caret.current = null
     })
     return caret
}

/* ------------------------------ Summa ------------------------------ */
// name="amount" -> formaga "3000000" tushadi. max dan oshsa forma yuborilmaydi va sabab ko'rsatiladi.

export const MoneyInput = ({ Input = "input", name, min = 1, max = 1_000_000_000, defaultValue = "", onValue, ...rest }) => {
     const [digits, setDigits] = useState(() => parseMoney(defaultValue))
     const ref = useRef(null)
     const caretRef = useCaret(ref)
     const hintId = useId()
     const number = Number(digits)

     useEffect(() => {
          if (!ref.current) return
          let error = ""
          if (digits && number < min) error = min <= 1 ? "Summa 0 dan katta bo'lsin" : `Summa kamida ${formatMoney(String(min))} so'm bo'lsin`
          else if (number > max) error = `Summa ${formatMoney(String(max))} so'mdan oshmasin`
          ref.current.setCustomValidity(error)
     }, [digits, number, min, max])

     const handleChange = (e) => {
          const next = parseMoney(e.target.value)
          caretRef.current = caretAfter(formatMoney(next), parseMoney(e.target.value.slice(0, e.target.selectionStart ?? e.target.value.length)).length)
          setDigits(next)
          onValue?.(next)
     }

     return <>
          <Input
               {...rest}
               ref={ref}
               type="text"
               inputMode="numeric"
               autoComplete="off"
               value={formatMoney(digits)}
               onChange={handleChange}
               aria-describedby={digits ? hintId : undefined}
          />
          <input type="hidden" name={name} value={digits} />
          <Words id={hintId} hidden={!digits}>{number > max ? `Eng ko'pi bilan ${moneyWords(String(max))}` : moneyWords(digits)}</Words>
     </>
}

/* ------------------------------ Telefon ------------------------------ */
// name="phone_number" -> formaga "+998901234567" tushadi. 9 ta raqam to'lmaguncha forma yuborilmaydi.
// +998 o'zi yoziladi, "998901234567" yoki "+998 90 123 45 67" qo'yilsa ham to'g'ri o'qiladi.

export const PhoneInput = ({ Input = "input", name, defaultValue = "", onValue, ...rest }) => {
     const [digits, setDigits] = useState(() => phoneRest(defaultValue))
     const ref = useRef(null)
     const caretRef = useCaret(ref)

     useEffect(() => {
          if (!ref.current) return
          ref.current.setCustomValidity(digits && digits.length < PHONE_LENGTH
               ? `Telefon raqami to'liq emas: ${PHONE_PREFIX} dan keyin ${PHONE_LENGTH} ta raqam kerak`
               : "")
     }, [digits])

     const handleChange = (e) => {
          const next = phoneRest(e.target.value)
          const before = phoneRest(e.target.value.slice(0, e.target.selectionStart ?? e.target.value.length))
          caretRef.current = caretAfter(formatPhone(next), before.length, PHONE_PREFIX.length + 1)
          setDigits(next)
          onValue?.(phoneValue(next))
     }

     return <>
          <Input
               {...rest}
               ref={ref}
               type="tel"
               inputMode="tel"
               autoComplete="off"
               placeholder={`${PHONE_PREFIX} 90 123 45 67`}
               value={formatPhone(digits)}
               onChange={handleChange}
          />
          <input type="hidden" name={name} value={phoneValue(digits)} />
     </>
}