/** Home: the page before the apps. It shows only what this person may open. */
import * as React from "react";
import { createRoot } from "react-dom/client";
import { AppShell, DeadEnd, List, ListItem, Page, Section } from "@advisense/ui";
import { appsWithText, HOME, ourApps } from "./apps";
import { labButton } from "./lab-button";

function App() {
  const [hash, setHash] = React.useState(window.location.hash);
  React.useEffect(() => {
    const follow = () => setHash(window.location.hash);
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, []);
  const closed = hash === "#/closed";
  return (
    <AppShell title={closed ? "Payroll" : "Home"} view={closed ? "Not open to you" : "Home"} homeHref={closed ? "#/" : HOME} actions={labButton} apps={ourApps()}
      search={{ groups: [{ label: "Your apps", items: appsWithText.map((a) => ({ value: a.href, label: a.label, icon: a.icon, onClick: () => { window.location.href = a.href; } })) }] }}
      account={{ name: "Anna Lindqvist", onSignOut: () => { window.location.href = "app.html#/signin"; } }}>
      {closed ? (
        <DeadEnd kind="noAccess" description="Payroll is for the payroll team. Erik Holm can give you access." />
      ) : (
        <Page title="Good morning, Anna">
          <Section title="Your apps">
            <List label="Your apps">{appsWithText.map((a) => <ListItem key={a.href} icon={a.icon} title={a.label} description={a.about} href={a.href} />)}</List>
          </Section>
        </Page>
      )}
    </AppShell>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
