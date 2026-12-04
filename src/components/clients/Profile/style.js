import styled from "styled-components"
import { colors, display, layout, media } from "../../../utils/theme"

/* Mijoz profili: faqat shu sahifaga xos qismlar. Umumiylari ProfileParts da. */

export const CopyButton = styled.button`
     min-height: 3rem;
     padding: 0 1.1rem;
     border: 1px solid rgba(255, 255, 255, 0.5);
     border-radius: ${layout.radius};
     background: rgba(255, 255, 255, 0.12);
     color: #fff;
     font: inherit;
     font-weight: 700;
     cursor: pointer;

     &:hover {
          background: rgba(255, 255, 255, 0.22);
     }

     &:focus-visible {
          outline: 3px solid #fff;
          outline-offset: 2px;
     }
`

export const PlanLine = styled.div`
     display: grid;
     gap: 0.9rem;
     padding: 1.1rem 0 0.3rem;

     h3 {
          ${display};
          font-size: 1.15rem;
     }

     ul {
          display: grid;
          grid-template-columns: repeat(3, auto);
          justify-content: start;
          gap: 0.5rem 2rem;
          list-style: none;
     }

     /* Sana uzun: telefonda alohida qatorga tushadi, "26-dekabr" bo'linib qolmaydi */
     li:last-child {
          grid-column: 1 / -1;
     }

     li strong {
          display: block;
          font-size: 1.35rem;
          font-variant-numeric: tabular-nums;
     }

     li span {
          color: ${colors.steel};
          font-size: 0.85rem;
     }

     ${media.tablet} {
          ul {
               gap: 0.5rem 3rem;
          }

          li:last-child {
               grid-column: auto;
          }
     }
`

export const PhoneLink = styled.a`
     color: ${colors.floor};
     font-weight: 700;
     text-underline-offset: 3px;
`