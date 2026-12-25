import * as React from "react";
import { cx, focusRing, text, touchTarget, slot, bandGutter, listPlain } from "../recipes";
import { own, type Locked } from "../lock";
import { useLayout } from "../hooks";
import { useFits } from "../measure";
import { useWhenHidden } from "../focus";
import { createPortal } from "react-dom";
import { ModalPopups, useModalLayer } from "../surface";
import { Anchor, useStrings } from "../provider";
import { Logo } from "./Logo";
import { Button } from "./Button";
import { Sheet, SheetTrigger, SheetContent, SheetTitle } from "./Sheet";
import { DialogHeader, DialogBody } from "./Dialog";

/* ---------- Top navigation ---------- */

export interface NavItem {
  /** Text of the link. */
  label: string;
  /** Where the link leads. */
  href: string;
  /** The page that is open now. Set it on one item. */
  current?: boolean;
}

export interface NavBarProps extends Locked<React.HTMLAttributes<HTMLElement>> {
  /** The links. When they do not fit, they fold into a menu. */
  items: NavItem[];
  /** Where the logo leads. Default "/". */
  homeHref?: string;
  /** Right-hand actions: search, language, the Contact button. */
  actions?: React.ReactNode;
}

const navLink = cx(text.action, focusRing, touchTarget, "adv:whitespace-nowrap adv:border-b adv:border-transparent adv:py-1.5 adv:text-ink adv:no-underline adv:hover:border-ink adv:aria-[current=page]:border-ink");

/**
 * The actions, drawn once and shown in one of two places. They live in an element of their own that moves between the
 * bar and the menu, so a search box keeps its text when the bar folds or the menu closes. The first render (the one a
 * server makes) puts them straight in the bar.
 */
function useMovable(content: React.ReactNode) {
  const [host, setHost] = React.useState<HTMLElement | null>(null);
  const bar = React.useRef<HTMLDivElement>(null);
  useLayout(() => {
    const el = document.createElement("div");
    el.className = "adv:contents";
    bar.current?.append(el);
    setHost(el);
    return () => el.remove();
  }, []);
  const menu = React.useCallback((el: HTMLDivElement | null) => { if (host) (el ?? bar.current)?.append(host); }, [host]);
  return { bar, menu, host, inBar: host ? createPortal(content, host) : content };
}

/**
 * Website and app header: logo upper-left (its primary placement), mono links, actions on the right.
 * Responds to its own width and its own content: when the links and actions no longer fit on one line (and always
 * under container-wide, 768px) they move into a sheet behind a menu button. One component; nothing for the app to
 * switch, and no limit on the number of links to remember. Its gutters are the band gutters, so the logo and the
 * actions line up with a Hero and a Page of the same width, and stop at content-max on wide screens.
 */
export function NavBar({ items, homeHref = "/", actions, ...rest }: NavBarProps) {
  const t = useStrings();
  const [open, setOpen] = React.useState(false);
  /* The words in the actions. Folded away, they have no width to watch, so new words are the sign to measure the row again. */
  const [words, setWords] = React.useState("");
  const [row, fits] = useFits<HTMLElement>([...items.map((it) => it.label), words].join("|"));
  /* The menu closes when its button leaves because the links fit again. */
  const [menuButton, setMenuButton] = React.useState<HTMLElement | null>(null);
  useWhenHidden([menuButton], open, () => setOpen(false));
  /* The actions are declared beside the sheet, not in it, so their menus and lists are made known to it here. */
  const layer = useModalLayer(setOpen);
  const moving = useMovable(<ModalPopups value={layer.popups}>{actions}</ModalPopups>);
  /* Not while the menu is open: the bar would come back for a moment and close it under the person's hands. */
  useLayout(() => { if (moving.host && !open) setWords(moving.host.textContent ?? ""); });
  /* Shown from container-wide up while the row fits; otherwise the menu button takes over. */
  const inline = (display: string) => cx("adv:hidden adv:flex-none", fits && display);
  return (
    <div className={slot}>
      <header ref={row} className={cx("adv:flex adv:h-[calc(var(--adv-nav-height)+var(--adv-safe-top))] adv:short:h-[calc(var(--adv-app-bar-height)+var(--adv-safe-top))] adv:pt-(--adv-safe-top) adv:items-center adv:gap-12 adv:border-b adv:border-bar-line adv:bg-bar adv:glass adv:text-ink", bandGutter)} {...own(rest)}>
        <Anchor href={homeHref} aria-label={t.home} className={cx("adv:flex adv:flex-none adv:text-ink", focusRing, touchTarget)}><Logo height={22} /></Anchor>
        <nav aria-label={t.mainNavigation} className={cx("adv:mx-auto", inline("adv:@wide:block"), "adv:screen-only")}>
          <ul className="adv:m-0 adv:flex adv:list-none adv:gap-6 adv:p-0">
            {items.map((it, i) => (
              <li key={i}><Anchor href={it.href} aria-current={it.current ? "page" : undefined} className={navLink}>{it.label}</Anchor></li>
            ))}
          </ul>
        </nav>
        <div ref={moving.bar} className={cx("adv:items-center adv:gap-2", actions ? inline("adv:@wide:flex") : "adv:hidden", "adv:screen-only")}>{moving.inBar}</div>
        <div ref={setMenuButton} className={cx("adv:ml-auto adv:flex-none adv:screen-only", fits && "adv:@wide:hidden")}>
          <Sheet side="right" open={open} onOpenChange={layer.onOpenChange}>
            <SheetTrigger render={<Button variant="ghost" icon="menu" aria-label={t.menu} />} />
            <SheetContent>
              <DialogHeader><SheetTitle>{t.menu}</SheetTitle></DialogHeader>
              <DialogBody>
                <nav aria-label={t.mainNavigation}>
                  <ul className={listPlain}>
                    {items.map((it, i) => (
                      <li key={i}>
                        <Anchor href={it.href} onClick={() => setOpen(false)} aria-current={it.current ? "page" : undefined}
                          className={cx(focusRing, "adv:flex adv:min-h-(--adv-control-lg) adv:items-center adv:border-b adv:border-hairline adv:type-headline-xs adv:text-ink adv:no-underline adv:aria-[current=page]:font-medium")}>
                          {it.label}
                        </Anchor>
                      </li>
                    ))}
                  </ul>
                </nav>
                {actions && <div ref={moving.menu} className="adv:mt-6 adv:flex adv:flex-wrap adv:items-center adv:gap-2" />}
              </DialogBody>
            </SheetContent>
          </Sheet>
        </div>
      </header>
    </div>
  );
}
