import styled from "styled-components"
import { colors, layout } from "../../utils/theme"

// "Chiqish" tugmasi Profil sahifalarida. Telefonda va Telegram mini ilovada yon menyu yo'q (pastki tab panel bor),
// shuning uchun chiqish shu yerda. onLogout DashboardLayout dan Outlet context orqali keladi.
const Button = styled.button`
     justify-self: start;
     min-height: 2.75rem;
     padding: 0 1.5rem;
     border: 1px solid ${colors.danger};
     border-radius: ${layout.radius};
     background: transparent;
     color: ${colors.danger};
     font: inherit;
     font-weight: 700;
     cursor: pointer;
     transition: background-color 0.2s ease, color 0.2s ease;

     &:hover {
          background: ${colors.danger};
          color: ${colors.night};
     }

     &:focus-visible {
          outline: 3px solid ${colors.neon};
          outline-offset: 3px;
     }
`

const LogoutButton = ({ onLogout }) => (onLogout ? <Button type="button" onClick={onLogout}>Chiqish</Button> : null)

export default LogoutButton