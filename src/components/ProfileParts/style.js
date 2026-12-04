import styled, { css } from "styled-components"
import { colors, display, fonts, gradients, layout, media } from "../../utils/theme"

const focusRing = css`
     &:focus-visible {
          outline: 3px solid ${colors.neon};
          outline-offset: 2px;
     }
`

/* Profil sahifalarining umumiy qismlari: salomlashish, bo'limlar, ma'lumotlar ro'yxati, parol formasi */

export const Page = styled.div`
     display: grid;
     gap: 2.5rem;
     max-width: 46rem;
`

export const Hero = styled.header`
     display: grid;
     gap: 0.9rem;

     h1 {
          ${display};
          font-size: clamp(2rem, 6vw, 3rem);
     }

     p {
          max-width: 36rem;
          color: ${colors.steel};
          font-size: 1.0625rem;
          line-height: 1.55;
     }

     /* Shiftdagi LED chiziq: avatar o'rniga sahifaning yagona bezagi */
     &::after {
          content: "";
          width: 4rem;
          height: 3px;
          border-radius: 2px;
          background: ${colors.neon};
          box-shadow: 0 0 14px ${colors.neon};
     }
`

export const Badge = styled.span`
     justify-self: start;
     padding: 0.25rem 0.7rem;
     border: 1px solid ${colors.line};
     border-radius: 999px;
     color: ${colors.neon};
     font-size: 0.8125rem;
     font-weight: 700;
     letter-spacing: 0.04em;
     text-transform: uppercase;
`

export const Block = styled.section`
     display: grid;
     gap: 1rem;
     min-width: 0;
`

export const BlockTitle = styled.h2`
     ${display};
     font-size: 1.25rem;
     padding-bottom: 0.9rem;
     border-bottom: 1px solid ${colors.line};
`

export const BlockHint = styled.p`
     color: ${colors.steel};
     font-size: 0.9375rem;
     line-height: 1.55;

     a {
          color: ${colors.floor};
          font-weight: 700;
          text-underline-offset: 3px;
     }
`

export const DetailList = styled.dl`
     display: grid;

     > div {
          display: grid;
          gap: 0.2rem 1.5rem;
          padding: 0.9rem 0;
          border-bottom: 1px solid ${colors.line};

          ${media.tablet} {
               grid-template-columns: 12rem 1fr;
               align-items: baseline;
          }
     }

     dt {
          color: ${colors.steel};
          font-size: 0.9rem;
     }

     dd {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.4rem 0.75rem;
          font-size: 1.0625rem;
          font-weight: 600;
          overflow-wrap: anywhere;
     }
`

const TONES = { ok: colors.ok, warn: colors.warn, idle: colors.steel }

export const Tag = styled.span`
     padding: 0.15rem 0.55rem;
     border: 1px solid ${({ $tone }) => TONES[$tone] ?? colors.steel};
     border-radius: 999px;
     color: ${({ $tone }) => TONES[$tone] ?? colors.steel};
     font-size: 0.78rem;
     font-weight: 700;
`

/* Parol formasi */
export const Form = styled.form`
     display: grid;
     gap: 1rem;
`

export const Field = styled.div`
     display: grid;
     gap: 0.4rem;

     label {
          font-weight: 700;
          font-size: 0.9375rem;
     }

     small {
          color: ${colors.steel};
          font-size: 0.85rem;
     }
`

export const Input = styled.input`
     width: 100%;
     min-height: 3.25rem;
     padding: 0 1rem;
     border: 1px solid ${colors.line};
     border-radius: ${layout.radius};
     background: ${colors.deep};
     color: ${colors.floor};
     font: inherit;
     font-size: 1rem;
     transition: border-color 0.2s ease, box-shadow 0.2s ease;

     &:hover {
          border-color: rgba(141, 180, 255, 0.4);
     }

     &:focus-visible {
          outline: none;
          border-color: ${colors.neon};
          box-shadow: 0 0 0 3px rgba(61, 99, 255, 0.45);
     }
`

export const Row = styled.div`
     display: flex;
     flex-wrap: wrap;
     align-items: center;
     gap: 0.75rem;
`

export const Button = styled.button`
     min-height: 3rem;
     padding: 0 1.25rem;
     border: 1px solid ${({ $primary }) => ($primary ? colors.electric : colors.line)};
     border-radius: ${layout.radius};
     background: ${({ $primary }) => ($primary ? colors.electric : "transparent")};
     color: ${({ $danger }) => ($danger ? colors.danger : "#fff")};
     font: inherit;
     font-weight: 700;
     cursor: pointer;
     transition: background 0.2s ease, border-color 0.2s ease;

     &:hover:not(:disabled) {
          background: ${({ $primary }) => ($primary ? colors.electricHover : "rgba(141, 180, 255, 0.1)")};
          border-color: ${({ $primary, $danger }) => ($primary ? colors.electricHover : $danger ? colors.danger : colors.neon)};
     }

     &:disabled {
          opacity: 0.6;
          cursor: progress;
     }

     ${focusRing}
`

export const TextButton = styled.button`
     padding: 0.4rem 0;
     border: 0;
     background: none;
     color: ${colors.neon};
     font: inherit;
     font-weight: 700;
     cursor: pointer;
     text-underline-offset: 3px;

     &:hover {
          text-decoration: underline;
     }

     ${focusRing}
`

export const FormError = styled.p`
     padding: 0.7rem 1rem;
     border-left: 3px solid ${colors.danger};
     background: rgba(255, 93, 93, 0.1);
     font-size: 0.9375rem;
`

export const Flash = styled.p`
     padding: 0.7rem 1rem;
     border-left: 3px solid ${colors.ok};
     background: rgba(47, 211, 140, 0.1);
     font-size: 0.9375rem;
`

/* Zal kodi: qog'oz kartadagi raqamdek katta */
export const CodeCard = styled.div`
     display: flex;
     flex-wrap: wrap;
     align-items: center;
     justify-content: space-between;
     gap: 1rem 1.5rem;
     padding: clamp(1.25rem, 3vw, 1.75rem);
     border-radius: ${layout.radius};
     background: ${gradients.ticket};

     span {
          display: block;
          font-size: 0.9rem;
          color: rgba(255, 255, 255, 0.8);
     }

     strong {
          display: block;
          font-family: ${fonts.heading};
          font-weight: 800;
          font-stretch: 115%;
          font-size: clamp(2.5rem, 9vw, 3.75rem);
          letter-spacing: 0.06em;
          line-height: 1.05;
          font-variant-numeric: tabular-nums;
     }
`