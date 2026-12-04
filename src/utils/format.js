// Summa va telefon raqamini kiritish va ko'rsatish yordamchilari.
// Inputlarda foydalanuvchi ko'radigan matn (3 000 000, +998 90 123 45 67) va serverga ketadigan qiymat (3000000, +998901234567) alohida turadi.

export const digitsOnly = (value) => String(value ?? "").replace(/\D/g, "")

/* ------------------------------ Summa ------------------------------ */

export const MONEY_MAX_DIGITS = 12

// "0003 5" -> "35": raqamlar, boshidagi nollarsiz
export const parseMoney = (text) => digitsOnly(text).replace(/^0+/, "").slice(0, MONEY_MAX_DIGITS)

// "3000000" -> "3 000 000"
export const formatMoney = (digits) => String(digits).replace(/\B(?=(\d{3})+(?!\d))/g, " ")

const trim = (n) => String(Math.round(n * 100) / 100).replace(".", ",")

// Nollarni adashtirmaslik uchun yoniga yoziladigan qisqa o'qilishi: "3000000" -> "3 mln so'm"
export const moneyWords = (digits) => {
     const n = Number(digits)
     if (!n) return ""
     if (n >= 1e9) return `${trim(n / 1e9)} mlrd so'm`
     if (n >= 1e6) return `${trim(n / 1e6)} mln so'm`
     if (n >= 1e3) return `${trim(n / 1e3)} ming so'm`
     return `${n} so'm`
}

/* ------------------------------ Telefon ------------------------------ */

export const PHONE_PREFIX = "+998"
export const PHONE_LENGTH = 9 // +998 dan keyingi raqamlar soni

// Kiritilgan yoki qo'yilgan (paste) matndan +998 dan keyingi raqamlarni ajratadi (ko'pi bilan 9 ta).
// "+998 90 123", "998901234567", "90 123 45 67" hammasi bir xil natija beradi.
// Maydondagi matn doim "+998" bilan boshlanadi, shuning uchun "+" bor bo'lsa 998 prefiks hisoblanadi.
export const phoneRest = (text) => {
     const raw = String(text ?? "").trim()
     let digits = digitsOnly(raw)
     if (digits.startsWith("998") && (raw.startsWith("+") || digits.length >= 12)) digits = digits.slice(3)
     return digits.slice(0, PHONE_LENGTH)
}

// "901234567" -> "+998 90 123 45 67"; bo'sh bo'lsa bo'sh
export const formatPhone = (rest) => {
     if (!rest) return ""
     const groups = [rest.slice(0, 2), rest.slice(2, 5), rest.slice(5, 7), rest.slice(7, 9)].filter(Boolean)
     return `${PHONE_PREFIX} ${groups.join(" ")}`
}

// Serverga ketadigan qiymat: "+998901234567"
export const phoneValue = (rest) => (rest ? `${PHONE_PREFIX}${rest}` : "")

// Ro'yxatda ko'rsatish uchun: to'liq raqam chiroyli, noma'lum ko'rinish o'zgarishsiz qoladi
export const phoneView = (phone) => {
     const rest = phoneRest(phone)
     return rest.length === PHONE_LENGTH ? formatPhone(rest) : String(phone ?? "")
}

/* ------------------------------ Kursor ------------------------------ */

// Matnda `count` ta raqamdan keyingi joy (kursor shu yerga qo'yiladi). `from` dan oldingi belgilar (+998) sanalmaydi.
export const caretAfter = (text, count, from = 0) => {
     if (count <= 0) return Math.min(from, text.length)
     let seen = 0
     for (let i = from; i < text.length; i += 1) {
          if (/\d/.test(text[i])) seen += 1
          if (seen === count) return i + 1
     }
     return text.length
}

/* ------------------------------ Sana ------------------------------ */

// Brauzerlarda o'zbek tili ma'lumoti bo'lmasligi mumkin, shuning uchun oy nomlari qo'lda yozilgan
const MONTHS = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"]

// "2026-12-08T..." -> "8-dekabr, 2026" (sana bo'lmasa bo'sh matn)
export const longDate = (value) => {
     const date = new Date(value)
     if (Number.isNaN(date.getTime())) return ""
     return `${date.getDate()}-${MONTHS[date.getMonth()]}, ${date.getFullYear()}`
}