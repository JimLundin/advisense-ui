/**
 * Demo: the Advisense website, built only from @advisense/ui. No CSS, no inline styles, no breakpoints of its own.
 * The header folds into a menu, the hero panel, cards and figures reflow, and the footer stacks, all by themselves.
 */
import { createRoot } from "react-dom/client";
import {
  AppShell, NavBar, Hero, Page, Grid, Stack, InfoPanel, Card, Stat, Button, Heading, Eyebrow,
  Accordion, AccordionItem, AccordionTrigger, AccordionContent, Footer,
} from "@advisense/ui";
import { LabButton } from "./lab-button";

/* Photography is not kept in the public repository: neutral placeholders stand in for the image library. */
const shade = (a: string, b: string) => "data:image/svg+xml," + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="1600" height="1000" fill="url(#g)"/></svg>`);

function Site() {
  return (
    <AppShell header={
      <NavBar homeHref="#" items={[
        { label: "Services", href: "#services", current: true }, { label: "Insights", href: "#insights" },
        { label: "About us", href: "#about" }, { label: "Careers", href: "#careers" },
      ]} actions={<><LabButton /><Button variant="ghost" icon="search" aria-label="Search" /><Button size="sm">Talk to an expert</Button></>} />
    }>
      <Hero image={shade("#2a2a28", "#b6b4ad")} panel={{
        ground: "green",
        eyebrow: "Risk, Resilience & Compliance", title: <>Turning complexity into <em>confident</em> decisions</>,
        children: "We help financial institutions and corporates manage risk and meet regulation, from strategy to execution.",
        actions: <><Button>Talk to an expert</Button><Button variant="secondary">Our services</Button></>,
      }} />

      <Page spacing="reading">
        <Grid tile="sm">
          <Stat label="Founded" value="2008" />
          <Stat label="Experts" value="900+" />
          <Stat label="Offices" value="20" />
          <Stat label="Clients" value="1,500" />
        </Grid>

        <Stack>
        <Stack gap="sm">
          <Eyebrow>Insights</Eyebrow>
          <Heading size="md">What we are working on</Heading>
        </Stack>
        <Grid>
          <Card href="#insights" image={shade("#3a3a38", "#d6d6d4")} eyebrow="Article" title="DORA one year in: what supervisors are finding" tags={["DORA", "ICT risk"]} meta="2026 / 12 / 02" description="Common gaps in third-party registers, incident classification and resilience testing." />
          <Card href="#insights" image={shade("#000000", "#777670")} eyebrow="Report" title="AML in the age of instant payments" tags={["AML"]} meta="2026 / 11 / 18" description="Real-time screening changes where controls must sit and how fast alerts are resolved." />
          <Card href="#insights" image={shade("#777670", "#e9e8e6")} eyebrow="Webinar" title="Model risk after the AI Act" tags={["Model risk", "AI"]} meta="2026 / 10 / 30" description="How validation teams can adapt their frameworks to general-purpose models." />
        </Grid>
        </Stack>

        <Grid tile="lg">
          <InfoPanel ground="green" eyebrow="Advisense | Operational risk" title="Resilience is a capability, not a document"
            meta={["Advisense / Newsletter", "2027 / 01 / 28"]} actions={<Button variant="secondary">Subscribe</Button>}>
            A monthly letter on operational resilience, third-party risk and what regulators expect next.
          </InfoPanel>
          <Stack gap="sm">
            <Heading size="sm">Questions we hear</Heading>
            <Accordion>
              <AccordionItem><AccordionTrigger>Do you work outside the Nordics?</AccordionTrigger><AccordionContent>Yes. We have offices across Europe and serve clients globally.</AccordionContent></AccordionItem>
              <AccordionItem><AccordionTrigger>Can you run our compliance function?</AccordionTrigger><AccordionContent>We offer managed services for AML, compliance monitoring and DPO roles.</AccordionContent></AccordionItem>
              <AccordionItem><AccordionTrigger>How do engagements start?</AccordionTrigger><AccordionContent>With a short scoping call and a fixed-price assessment.</AccordionContent></AccordionItem>
            </Accordion>
          </Stack>
        </Grid>
      </Page>

      <Footer links={[{ label: "Contact", href: "#" }, { label: "Privacy", href: "#" }, { label: "Cookies", href: "#" }, { label: "LinkedIn", href: "#" }]}
        cities={["Aarhus", "Bergen", "Copenhagen", "Frankfurt", "Helsinki", "London", "Oslo", "Stockholm"]} />
    </AppShell>
  );
}

createRoot(document.getElementById("root")!).render(<Site />);
