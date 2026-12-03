import styled from "styled-components"
import { colors, layout } from "../../utils/theme"

// Yuklanmoqda va xato holati: abonementlar o'rnida turadi
export const State = styled.div`
     display: grid;
     justify-items: start;
     gap: 0.6rem;
     padding: clamp(1.25rem, 3vw, 2rem);
     border: 1px dashed ${colors.line};
     border-radius: ${layout.radius};
     color: ${colors.steel};

     strong {
          color: ${colors.floor};
          font-size: 1.1rem;
     }

     a {
          color: ${colors.neon};
          font-weight: 600;
     }
`

export const Retry = styled.button`
     min-height: 48px;
     padding: 0 1.25rem;
     border: 1px solid ${colors.neon};
     border-radius: ${layout.radius};
     background: transparent;
     color: ${colors.floor};
     font: inherit;
     font-weight: 700;
     cursor: pointer;
     transition: background-color 0.2s ease, color 0.2s ease;

     &:hover {
          background: ${colors.neon};
          color: ${colors.night};
     }

     &:focus-visible {
          outline: 3px solid ${colors.neon};
          outline-offset: 3px;
     }
`

/* Chegirma izohi: "-20%  30-dekabrgacha  avval 250 000 so'm" */
export const Note = styled.p`
     display: flex;
     flex-wrap: wrap;
     align-items: center;
     gap: 0.35rem 0.6rem;
     margin-top: 0.6rem;
     font-size: 0.875rem;
     color: inherit;

     s {
          opacity: 0.8;
     }
`

export const Percent = styled.span`
     padding: 0.1rem 0.55rem;
     border: 1px solid ${colors.warn};
     border-radius: 999px;
     color: ${colors.warn};
     font-weight: 800;
     font-variant-numeric: tabular-nums;
`