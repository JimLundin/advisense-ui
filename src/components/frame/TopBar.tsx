/**
 * The end of the top bar: what every app has there, in one order. AppShell draws it from what the app gives; an app
 * can't change the order, the icons or the words, so that someone who knows one app finds everything in the next.
 */
import * as React from "react";
import { useStrings } from "../../provider";
import { Avatar } from "../base/Avatar";
import { Button } from "../base/Button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLinkItem, DropdownMenuSeparator, DropdownMenuTrigger } from "../base/Menus";
import { CommandDialog, type CommandProps } from "../composed/Command";

/** What the search of an app finds, and who takes what it doesn't find. */
export type ShellSearch = Pick<CommandProps, "groups" | "placeholder" | "emptyText" | "onAsk">;

/** One of the apps this person may open. */
export interface ShellApp {
  /** Name of the app: "Tasks". */
  label: string;
  /** Material Symbols name. */
  icon: string;
  /** Address of the app. */
  href: string;
  /** The app that is open now. Set it on one. */
  current?: boolean;
}

/** The person who is signed in. */
export interface ShellAccount {
  /** Full name. An app that doesn't know it leaves it out: a person icon and "Your account" show instead. */
  name?: string;
  /** Portrait URL. Initials show without one. */
  src?: string;
  /** More items for the menu, above "Sign out": settings, feedback, help. DropdownMenuItems. */
  menu?: React.ReactNode;
  /** Signs the person out. Every app has it. */
  onSignOut: () => void;
}

const isApple = () => /Mac|iPhone|iPad/.test(navigator.platform);

/** Search, its button and its shortcut: ⌘K on Apple devices, Ctrl+K elsewhere. */
function SearchAction(search: ShellSearch) {
  const t = useStrings();
  const [open, setOpen] = React.useState(false);
  const button = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const alone = isApple() ? e.metaKey && !e.ctrlKey : e.ctrlKey && !e.metaKey;
      if (!alone || e.shiftKey || e.altKey || e.key.toLowerCase() !== "k") return;
      e.preventDefault();
      /* Behind an open dialog the page is out of reach, and so is its search: never a dialog from a dialog. */
      if (button.current?.closest("[inert], [aria-hidden=true]")) return;
      setOpen(true);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
  return (
    <>
      <Button ref={button} variant="ghost" icon="search" aria-label={t.openSearch} aria-keyshortcuts="Control+K Meta+K" aria-haspopup="dialog" onClick={() => setOpen(true)} />
      <CommandDialog open={open} onOpenChange={setOpen} {...search} />
    </>
  );
}

/** Home first, then the apps this person may open. */
function AppsAction({ apps, homeHref }: { apps: ShellApp[]; homeHref: string }) {
  const t = useStrings();
  /* A Home of its own, unless one of the apps stands at that address: until there is a Home, the only app is it. */
  const all: ShellApp[] = apps.some((a) => a.href === homeHref) ? apps : [{ label: t.homeApp, icon: "home", href: homeHref, current: !apps.some((a) => a.current) }, ...apps];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" icon="apps" aria-label={t.yourApps} />} />
      <DropdownMenuContent align="end">
        <DropdownMenuGroup label={t.yourApps}>
          {all.map((a) => <DropdownMenuLinkItem key={a.href} icon={a.icon} href={a.href} aria-current={a.current ? "page" : undefined} closeOnClick>{a.label}</DropdownMenuLinkItem>)}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** The person's own menu. It always ends in "Sign out". */
function AccountAction({ name, src, menu, onSignOut }: ShellAccount) {
  const t = useStrings();
  return (
    <DropdownMenu>
      {name
        ? <DropdownMenuTrigger nativeButton={false} render={<Avatar name={name} src={src} size="sm" />} />
        : <DropdownMenuTrigger render={<Button variant="ghost" icon="person" aria-label={t.yourAccount} />} />}
      <DropdownMenuContent align="end">
        <DropdownMenuGroup label={name || t.yourAccount}>{menu}</DropdownMenuGroup>
        {menu && <DropdownMenuSeparator />}
        <DropdownMenuItem icon="logout" onClick={onSignOut}>{t.signOut}</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Internal: search, the apps and the person, in the order they always have. */
export function TopBarEnd({ search, apps, account, homeHref }: { search?: ShellSearch; apps?: ShellApp[]; account?: ShellAccount; homeHref: string }) {
  return (
    <>
      {search && <SearchAction {...search} />}
      {apps && <AppsAction apps={apps} homeHref={homeHref} />}
      {account && <AccountAction {...account} />}
    </>
  );
}
