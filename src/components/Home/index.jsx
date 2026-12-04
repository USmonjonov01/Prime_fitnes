import { useId, useState } from "react"
import {
     Actions, Amount, Beam, ContactGrid, ContactSection, Currency, Details, Gallery, GhostButton, Hero, HeroInner,
     Includes, InstaShot, Intro, Lead, PhoneLink, Photo, PricingSection, PrimaryButton, Row, Rows, Section,
     SectionTitle, Split, Ticket, TicketBottom, TicketMore, TicketMoreInner, TicketToggle, TicketTop,
     Tickets, Title, Wash, Wrap,
} from "./style"
import HeroBackground from "./HeroBackground"
import { ADDRESS, EQUIPMENT, INSTAGRAM, PHONE, PHONE_VIEW } from "../../utils/gym"
import { usePlans } from "../../utils/plans"
import PlansGate, { DiscountNote } from "../PlansGate"
import { IMAGES } from "../../utils/images"

// Zal galereyasi: birinchi rasm katta (ikki qator egallaydi), qolgan ikkitasi o'ngda.
// Rasm kesilib to'ldiriladi (cover). Katta rasm uchun asl o'lchami kamida 1600 px bo'lgani yaxshi.
const GALLERY = [
     { src: IMAGES.hallLed, alt: "Ko'k nur ostidagi zalning umumiy ko'rinishi" },
     { src: IMAGES.plateMachine, alt: "Disk bilan ishlaydigan trenajyor va skameyka" },
     { src: IMAGES.treadmills, alt: "Yugurish yo'lakchalari" },
]

const PriceTicket = ({ name, note, price, featured, includes, ...plan }) => {
     const [open, setOpen] = useState(false)
     const moreId = useId()

     return <Ticket $featured={featured} $open={open}>
          <TicketTop $featured={featured}>
               <h3>{name}</h3>
               <p>{note}</p>
               <DiscountNote plan={plan} />
          </TicketTop>
          <TicketBottom $featured={featured}>
               {price
                    ? <><Amount>{price}</Amount><Currency $featured={featured}>so'm</Currency></>
                    : <Currency $featured={featured}>Narxi aniqlanmoqda</Currency>}
          </TicketBottom>

          <TicketMore id={moreId} $open={open}>
               <TicketMoreInner>
                    <Includes aria-label={`${name}ga nimalar kiradi`}>
                         {includes.map((item) => <li key={item}>{item}</li>)}
                    </Includes>
               </TicketMoreInner>
          </TicketMore>

          <TicketToggle
               type="button"
               $open={open}
               $featured={featured}
               aria-expanded={open}
               aria-controls={moreId}
               onClick={() => setOpen((v) => !v)}
          >
               {open ? "Yopish" : "Batafsil"}
          </TicketToggle>
     </Ticket>
}

const Home = () => {
     const plans = usePlans()
     return <main>
          <Hero>
               <HeroBackground />
               <Wash aria-hidden="true" />
               <Beam viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M-20 330 H 380 L 500 215 H 1020" />
               </Beam>

               <HeroInner>
                    <Title>Prime Fit</Title>
                    <Lead>
                         Kosonsoydagi fitnes markaz. Ko'k nur ostidagi zalda ganteller,
                         stoykalar va skameykalar sizni kutadi.
                    </Lead>
                    <Actions>
                         <PrimaryButton href="#narxlar">Narxlarni ko'rish</PrimaryButton>
                         <GhostButton href={`tel:${PHONE}`}>Qo'ng'iroq qilish</GhostButton>
                    </Actions>
               </HeroInner>
          </Hero>

          <Section id="zal">
               <Wrap>
                    <Split>
                         <div>
                              <SectionTitle>Zalda nima bor</SectionTitle>
                              <Intro>Mashq uchun kerakli jihozlar bir joyda, hammasi qo'l ostida.</Intro>
                         </div>
                         <Rows>
                              {EQUIPMENT.map(({ title, text }) => (
                                   <Row key={title}>
                                        <h3>{title}</h3>
                                        <p>{text}</p>
                                   </Row>
                              ))}
                         </Rows>
                    </Split>

                    <Gallery>
                         {GALLERY.map(({ src, alt }) => (
                              <Photo key={alt}><img src={src} alt={alt} loading="lazy" /></Photo>
                         ))}
                    </Gallery>
               </Wrap>
          </Section>

          <PricingSection id="narxlar">
               <Wrap>
                    <SectionTitle>Narxlar</SectionTitle>
                    <PlansGate plans={plans}>
                         {(list) => <Tickets>
                              {list.map(({ id, ...ticket }) => <PriceTicket key={id} {...ticket} />)}
                         </Tickets>}
                    </PlansGate>
               </Wrap>
          </PricingSection>

          <ContactSection id="aloqa">
               <Wrap>
                    <ContactGrid>
                         <div>
                              <SectionTitle>Bizga qo'ng'iroq qiling</SectionTitle>
                              <PhoneLink href={`tel:${PHONE}`}>{PHONE_VIEW}</PhoneLink>

                              <Details>
                                   <div>
                                        <h3>Manzil</h3>
                                        {ADDRESS.map((line) => <p key={line}>{line}</p>)}
                                   </div>
                                   <div>
                                        <h3>Instagram</h3>
                                        <a href={`https://www.instagram.com/${INSTAGRAM}/`} target="_blank" rel="noreferrer">
                                             @{INSTAGRAM}
                                        </a>
                                   </div>
                              </Details>
                         </div>

                         <InstaShot
                              href={`https://www.instagram.com/${INSTAGRAM}/`}
                              target="_blank"
                              rel="noreferrer"
                              aria-label={`Instagramda @${INSTAGRAM} sahifasini ochish`}
                         >
                              <img src={IMAGES.instagramMirror} alt="Zaldagi oynada Prime Fit Instagram sahifasi" loading="lazy" />
                         </InstaShot>
                    </ContactGrid>
               </Wrap>
          </ContactSection>
     </main>
}

export default Home