     import styled from "styled-components"
import { colors } from "../../utils/theme"

// Summa yonidagi qisqa o'qilishi (masalan, "3 mln so'm"): nollarni adashtirmaslik uchun
export const Words = styled.small`
     color: ${colors.steel};
     font-size: 0.875rem;
     font-variant-numeric: tabular-nums;
`