import * as React from "react";
import { createPortal } from "react-dom";
import { Toast as BaseToast } from "@base-ui/react/toast";
import { cx, overlaySurface, focusRingEdge, text, own, type PartProps } from "../recipes";
import { useLayout, useShell } from "../hooks";
import { SurfacePortal, pinnedTheme } from "../surface";
import { useStrings } from "../provider";
import { StatusDot, type StatusLevel } from "./Tag";
import { Button } from "./Button";

/**
 * The app-wide toast queue. Call from anywhere:
 *   toast.add({ title: "Report saved", description: "Q3 risk review", type: "success" })
 *   toast.add({ title: "Item deleted", actionProps: { children: "Undo", onClick: undo } })
 * Types: "info" | "success" | "warning" | "error" (shown as a status dot; the title carries the meaning).
 */
export const toast = BaseToast.createToastManager();

export type ToastType = "info" | "success" | "warning" | "error";
const level: Record<ToastType, StatusLevel> = { info: "info", success: "low", warning: "medium", error: "high" };

function ToastList({ back }: { back: () => void }) {
  const t = useStrings();
  const { toasts } = BaseToast.useToastManager();
  return toasts.map((item) => (
    <BaseToast.Root key={item.id} toast={item} data-adv-toast=""
      /* Escape is spent on the toast: a dialog under it listens on the document, and would close too and lose what was typed. */
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        event.stopPropagation();
        toast.close(item.id);
        back();
      }}
      className={cx(overlaySurface, "adv:border adv:border-hairline", focusRingEdge)}>
      <BaseToast.Content className="adv:flex adv:items-start adv:gap-3 adv:overflow-hidden adv:p-4 adv:transition-opacity adv:duration-(--adv-duration-base) adv:data-behind:opacity-0 adv:data-expanded:opacity-100">
        {item.type && item.type in level && <span className="adv:pt-1.5"><StatusDot level={level[item.type as ToastType]} /></span>}
        <div className="adv:flex adv:min-w-0 adv:flex-1 adv:flex-col adv:gap-1">
          <BaseToast.Title className="adv:m-0 adv:type-body-ui adv:font-medium adv:text-ink" />
          <BaseToast.Description className={cx(text.muted, "adv:m-0 adv:type-body-sm")} />
        </div>
        {/* Taking the action answers the toast, so it leaves: "Undo" should not stay on screen after undoing. */}
        <BaseToast.Action render={<Button variant="secondary" size="sm" />} onClick={() => { toast.close(item.id); back(); }} />
        <BaseToast.Close render={<Button variant="ghost" size="sm" icon="close" aria-label={t.dismiss} />}
          /* By keyboard Base UI moves the focus on; a press with the pointer would leave it nowhere. */
          onClick={(event) => { if (event.detail > 0) back(); }} />
      </BaseToast.Content>
    </BaseToast.Root>
  ));
}

/**
 * The room the shell's bars take at the bottom of the screen, in px. Toasts are drawn at the end of <body>, above every
 * dialog, so they can't inherit the shell's insets; a probe inside the shell has that height, and is measured.
 */
function useShellClearance(shell: HTMLElement | null): [React.ReactNode, number] {
  const [probe, setProbe] = React.useState<HTMLElement | null>(null);
  const [clear, setClear] = React.useState(0);
  useLayout(() => {
    if (!probe) { setClear(0); return; }
    const measure = () => setClear(probe.offsetHeight);
    const observer = new ResizeObserver(measure);
    observer.observe(probe);
    measure();
    return () => observer.disconnect();
  }, [probe]);
  const node = shell && createPortal(<span ref={setProbe} aria-hidden className="adv:pointer-events-none adv:invisible adv:fixed adv:top-0 adv:left-0 adv:block adv:h-[var(--adv-shell-clear,var(--adv-shell-bottom,0px))] adv:w-px" />, shell);
  return [node, clear];
}

/** A toast portal that takes the shell's pinned theme, or else that of the place the Toaster is in. */
const ToastPortal = React.forwardRef<HTMLDivElement, BaseToast.Portal.Props>(function ToastPortal(props, ref) {
  const shell = useShell();
  return <BaseToast.Portal ref={ref} {...own(props)} className={pinnedTheme(shell) ?? props.className} />;
});

export interface ToasterProps extends PartProps {
  /** How many toasts show at once. Default 3. */
  limit?: number;
  /** Milliseconds before a toast leaves. Default 5000. */
  timeout?: number;
}

/**
 * Render once, anywhere in the app: in AppShell or beside it. Toasts stack bottom-right, above everything, an open
 * dialog included, and expand on hover or focus. On phones they sit above the shell's bottom bar and floating action.
 */
export function Toaster({ limit = 3, timeout = 5000, ...rest }: ToasterProps) {
  const [probe, clear] = useShellClearance(useShell());
  /* Where the focus was before it came to a toast. An action closes its toast, so the focus goes back there. */
  const from = React.useRef<HTMLElement | null>(null);
  const back = () => { if (from.current?.isConnected) from.current.focus({ preventScroll: true }); };
  return (
    <BaseToast.Provider toastManager={toast} limit={limit} timeout={timeout}>
      {probe}
      <SurfacePortal part={ToastPortal}>
        <BaseToast.Viewport {...own(rest)} onFocus={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) from.current = e.relatedTarget as HTMLElement; }} style={{ "--adv-toast-clear": `${clear}px` } as React.CSSProperties}
          className="adv:screen-only adv:fixed adv:right-[max(var(--adv-space-2),var(--adv-safe-right))] adv:bottom-[calc(var(--adv-toast-clear)+var(--adv-space-2))] adv:z-(--adv-layer-toast) adv:w-[calc(100vw-2rem)] adv:medium:right-[max(var(--adv-space-1)*4,var(--adv-safe-right))] adv:medium:bottom-8 adv:medium:w-95">
          <ToastList back={back} />
        </BaseToast.Viewport>
      </SurfacePortal>
    </BaseToast.Provider>
  );
}
