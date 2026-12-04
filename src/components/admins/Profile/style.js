import styled from "styled-components"
import { Link } from "react-router-dom"
import { colors, layout } from "../../../utils/theme"

/* Xodim va ega profili: faqat shu sahifaga xos qismlar. Umumiylari ProfileParts da. */

export const Today = styled.p`
     padding: 0.9rem 1.1rem;
     border-left: 3px solid ${colors.neon};
     background: rgba(61, 99, 255, 0.12);
     font-size: 1.0625rem;
     line-height: 1.55;
`

export const LinkList = styled.ul`
     display: grid;
     list-style: none;
`

export const QuickLink = styled(Link)`
     display: grid;
     gap: 0.15rem;
     padding: 0.9rem 0;
     border-bottom: 1px solid ${colors.line};
     color: ${colors.floor};
     text-decoration: none;

     strong {
          font-size: 1.0625rem;
     }

     span {
          color: ${colors.steel};
          font-size: 0.9rem;
     }

     &:hover strong {
          color: ${colors.neon};
     }

     &:focus-visible {
          outline: 3px solid ${colors.neon};
          outline-offset: 2px;
          border-radius: ${layout.radius};
     }
`