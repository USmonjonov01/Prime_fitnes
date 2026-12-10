import styled, { css } from "styled-components"
import { colors, display, layout } from "../../../utils/theme"

/* Mijoz kabinetidagi "Abonement hadiya qilish" bo'limi va uning modali */

const focusRing = css`
     &:focus-visible {
          outline: 3px solid ${colors.neon};
          outline-offset: 2px;
     }
`

export const Counters = styled.ul`
     display: flex;
     flex-wrap: wrap;
     gap: 0.5rem 2rem;
     list-style: none;
     padding: 1rem 0 0;

     li strong {
          display: block;
          font-size: 1.35rem;
          font-variant-numeric: tabular-nums;
     }

     li span {
          color: ${colors.steel};
          font-size: 0.85rem;
     }
`

export const GiftAction = styled.div`
     display: grid;
     gap: 0.6rem;
     justify-items: start;
     padding-top: 1rem;
`

export const GiftButton = styled.button`
     min-height: 3rem;
     padding: 0 1.25rem;
     border: 1px solid ${colors.neon};
     border-radius: ${layout.radius};
     background: transparent;
     color: ${colors.floor};
     font: inherit;
     font-weight: 700;
     cursor: pointer;
     transition: background-color 0.15s ease, color 0.15s ease;

     &:hover:not(:disabled) {
          background: ${colors.neon};
          color: ${colors.night};
     }

     &:disabled {
          opacity: 0.5;
          cursor: not-allowed;
     }

     ${focusRing}
`

export const Note = styled.p`
     color: ${colors.steel};
     font-size: 0.9rem;
     line-height: 1.45;
`

export const History = styled.ul`
     list-style: none;
     padding: 0;
     margin-top: 1rem;
     border-top: 1px solid ${colors.line};

     li {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 1rem;
          padding: 0.65rem 0;
          border-bottom: 1px solid ${colors.line};
          font-size: 0.95rem;
     }

     time {
          flex-shrink: 0;
          color: ${colors.steel};
          font-size: 0.85rem;
          font-variant-numeric: tabular-nums;
     }
`

/* Modal: brauzerning o'z <dialog> elementi (fokus ichida qoladi, Escape bilan yopiladi) */
export const Dialog = styled.dialog`
     width: min(26rem, calc(100vw - 2rem));
     max-height: calc(100dvh - 2rem);
     margin: auto;
     padding: 0;
     border: 1px solid ${colors.line};
     border-radius: ${layout.radius};
     background: ${colors.deep};
     color: ${colors.floor};
     overflow-y: auto;

     &::backdrop {
          background: rgba(5, 9, 24, 0.78);
     }

     &[open] {
          animation: gift-rise 0.2s ease-out;
     }

     @keyframes gift-rise {
          from {
               opacity: 0;
               transform: translateY(0.75rem);
          }
     }

     @media (prefers-reduced-motion: reduce) {
          &[open] {
               animation: none;
          }
     }
`

export const DialogHead = styled.div`
     display: flex;
     align-items: center;
     justify-content: space-between;
     gap: 1rem;
     padding: 1rem 1.25rem;
     border-bottom: 1px solid ${colors.line};

     h2 {
          ${display};
          font-size: 1.25rem;
     }
`

export const CloseButton = styled.button`
     width: 2.5rem;
     height: 2.5rem;
     flex-shrink: 0;
     border: 1px solid ${colors.line};
     border-radius: ${layout.radius};
     background: transparent;
     color: ${colors.steel};
     font-size: 1.2rem;
     line-height: 1;
     cursor: pointer;

     &:hover {
          color: ${colors.floor};
          border-color: ${colors.neon};
     }

     ${focusRing}
`

export const Body = styled.div`
     display: grid;
     gap: 1rem;
     padding: 1.25rem;
`

export const Field = styled.div`
     display: grid;
     gap: 0.4rem;

     label {
          font-weight: 600;
     }

     small {
          color: ${colors.steel};
          font-size: 0.85rem;
     }
`

export const Input = styled.input`
     width: 100%;
     min-height: 3rem;
     padding: 0 0.9rem;
     border: 1px solid ${colors.line};
     border-radius: ${layout.radius};
     background: ${colors.night};
     color: ${colors.floor};
     font: inherit;
     font-size: 1.1rem;
     letter-spacing: 0.05em;

     &:focus-visible {
          outline: none;
          border-color: ${colors.neon};
          box-shadow: 0 0 0 3px rgba(141, 180, 255, 0.35);
     }
`

export const ErrorText = styled.p`
     padding: 0.7rem 0.9rem;
     border: 1px solid ${colors.danger};
     border-radius: ${layout.radius};
     color: ${colors.danger};
     font-weight: 600;
`

export const Receiver = styled.div`
     display: grid;
     gap: 0.2rem;
     padding: 0.9rem 1rem;
     border: 1px solid ${colors.neon};
     border-radius: ${layout.radius};
     background: rgba(141, 180, 255, 0.08);

     span {
          color: ${colors.steel};
          font-size: 0.85rem;
     }

     strong {
          font-size: 1.2rem;
     }
`

export const Actions = styled.div`
     display: flex;
     flex-wrap: wrap;
     justify-content: flex-end;
     gap: 0.75rem;
`

export const Secondary = styled.button`
     min-height: 3rem;
     padding: 0 1.25rem;
     border: 1px solid ${colors.line};
     border-radius: ${layout.radius};
     background: transparent;
     color: ${colors.steel};
     font: inherit;
     font-weight: 600;
     cursor: pointer;

     &:hover {
          color: ${colors.floor};
          border-color: ${colors.steel};
     }

     ${focusRing}
`

export const Primary = styled.button`
     min-height: 3rem;
     padding: 0 1.5rem;
     border: 0;
     border-radius: ${layout.radius};
     background: ${colors.electric};
     color: #fff;
     font: inherit;
     font-weight: 800;
     cursor: pointer;
     transition: background-color 0.15s ease;

     &:hover:not(:disabled) {
          background: ${colors.electricHover};
     }

     &:disabled {
          opacity: 0.6;
          cursor: progress;
     }

     ${focusRing}
`
