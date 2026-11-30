import styled, { css, keyframes } from "styled-components"
import { Link } from "react-router-dom"
import { colors, display, layout, media } from "../../utils/theme"

const rise = keyframes`
     from {
          opacity: 0;
          transform: translateY(0.75rem);
     }
`

const focusRing = css`
     &:focus-visible {
          outline: 3px solid ${colors.neon};
          outline-offset: 3px;
     }
`

export const Page = styled.main`
     display: grid;
     place-items: center;
     min-height: 100vh;
     min-height: 100dvh;
     padding: clamp(2rem, 6vw, 4rem) ${layout.gutter};
     background:
          radial-gradient(70% 55% at 50% 0%, rgba(27, 59, 232, 0.45) 0%, rgba(5, 9, 24, 0) 70%),
          ${colors.night};
`

export const Card = styled.div`
     display: grid;
     justify-items: center;
     gap: 1.25rem;
     width: 100%;
     max-width: 40rem;
     text-align: center;
     animation: ${rise} 0.35s ease-out;

     @media (prefers-reduced-motion: reduce) {
          animation: none;
     }
`

/* 404: o'rtadagi nol shtanga disk (blin) ko'rinishida */
export const Figure = styled.p`
     ${display};
     display: flex;
     align-items: center;
     justify-content: center;
     gap: 0.04em;
     font-size: clamp(6rem, 26vw, 11rem);
     color: ${colors.floor};
`

export const Plate = styled.span`
     position: relative;
     display: inline-grid;
     place-items: center;
     width: 0.8em;
     height: 0.8em;
     border: 0.12em solid ${colors.neon};
     border-radius: 50%;
     box-shadow: 0 0 0.3em rgba(141, 180, 255, 0.5), inset 0 0 0.22em rgba(141, 180, 255, 0.35);

     &::before {
          content: "";
          position: absolute;
          inset: 0.09em;
          border: 0.03em solid ${colors.line};
          border-radius: 50%;
     }

     &::after {
          content: "";
          width: 0.14em;
          height: 0.14em;
          border: 0.035em solid ${colors.steel};
          border-radius: 50%;
          background: ${colors.night};
     }
`

export const Title = styled.h1`
     ${display};
     font-stretch: 115%;
     font-size: clamp(1.75rem, 5vw, 2.6rem);
`

export const Lead = styled.p`
     max-width: 32rem;
     color: ${colors.steel};
`

// Foydalanuvchi izlagan manzil: uzun bo'lsa ham ekrandan chiqib ketmaydi
export const Path = styled.p`
     max-width: 100%;
     padding: 0.35rem 0.8rem;
     border: 1px solid ${colors.line};
     border-radius: ${layout.radius};
     background: rgba(141, 180, 255, 0.06);
     color: ${colors.steel};
     font-size: 0.9rem;

     code {
          color: ${colors.floor};
          font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
          overflow-wrap: anywhere;
     }
`

export const Actions = styled.div`
     display: flex;
     flex-direction: column;
     align-items: stretch;
     gap: 0.75rem;
     width: 100%;
     margin-top: 0.5rem;

     ${media.tablet} {
          flex-direction: row;
          flex-wrap: wrap;
          justify-content: center;
          width: auto;
     }
`

const buttonBase = css`
     display: inline-flex;
     align-items: center;
     justify-content: center;
     min-height: 52px;
     padding: 0.85rem 1.7rem;
     border-radius: ${layout.radius};
     font: inherit;
     font-weight: 700;
     text-decoration: none;
     cursor: pointer;
     transition: background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease;

     ${focusRing}
`

export const PrimaryLink = styled(Link)`
     ${buttonBase};
     border: 1px solid ${colors.electric};
     background: ${colors.electric};
     color: #fff;

     &:hover {
          background: ${colors.electricHover};
          border-color: ${colors.electricHover};
     }
`

export const GhostLink = styled(Link)`
     ${buttonBase};
     border: 1px solid ${colors.neon};
     background: transparent;
     color: ${colors.floor};

     &:hover {
          background: ${colors.neon};
          color: ${colors.night};
     }
`

export const TextButton = styled.button`
     ${buttonBase};
     border: 1px solid transparent;
     background: transparent;
     color: ${colors.steel};

     &:hover {
          color: ${colors.floor};
     }
`

/* Avtomatik o'tish: LED chiziq soniyalar bilan qisqaradi */
export const Redirect = styled.div`
     display: grid;
     justify-items: center;
     gap: 0.6rem;
     width: 100%;
     max-width: 24rem;
     margin-top: 0.75rem;
     color: ${colors.steel};
     font-size: 0.9375rem;
`

export const Bar = styled.span`
     display: block;
     width: 100%;
     height: 4px;
     border-radius: 999px;
     background: ${colors.line};
     overflow: hidden;

     &::after {
          content: "";
          display: block;
          height: 100%;
          border-radius: inherit;
          background: ${colors.neon};
          box-shadow: 0 0 8px ${colors.neon};
          transform-origin: left;
          transform: scaleX(${({ $left }) => $left});
          transition: transform 1s linear;
     }

     @media (prefers-reduced-motion: reduce) {
          &::after {
               transition: none;
          }
     }
`

export const Stop = styled.button`
     padding: 0.25rem 0.5rem;
     border: 0;
     background: transparent;
     color: ${colors.neon};
     font-weight: 600;
     text-decoration: underline;
     text-underline-offset: 3px;
     cursor: pointer;

     &:hover {
          color: ${colors.floor};
     }

     ${focusRing}
`