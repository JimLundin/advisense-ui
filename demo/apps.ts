/** The apps of the demos. A real app gets this list from where its access is kept: only what this person may open. */
import type { ShellApp } from "@advisense/ui";

export const HOME = "home.html";

const all: (ShellApp & { about: string })[] = [
  { label: "Engagements", icon: "work", href: "app.html", about: "What we do for clients, and what waits for you" },
  { label: "Tasks", icon: "rate_review", href: "review.html", about: "Work that agents have done and you review" },
  { label: "Risk workspace", icon: "warning", href: "workspace.html", about: "Risks, controls and reports for one client" },
];

/** The list for the top bar of one of them, or of Home. */
export const ourApps = (open?: string) => all.map(({ about: _, ...app }): ShellApp => ({ ...app, current: app.label === open }));
export const appsWithText = all;
