import * as React from "react";
import { Toast as BaseToast } from "@base-ui/react/toast";
import { cx, overlaySurface, focusRingEdge, text } from "../recipes";
import { ShellRootContext } from "../hooks";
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

function ToastList() {
  const t = useStrings();
  const { toasts } = BaseToast.useToastManager();
  return toasts.map((item) => (
    <BaseToast.Root key={item.id} toast={item} data-adv-toast=""
      className={cx(overlaySurface, "adv:border adv:border-hairline", focusRingEdge)}>
      <BaseToast.Content className="adv:flex adv:items-start adv:gap-3 adv:overflow-hidden adv:p-4 adv:transition-opacity adv:duration-(--adv-duration-base) adv:data-behind:opacity-0 adv:data-expanded:opacity-100">
        {item.type && item.type in level && <span className="adv:pt-1.5"><StatusDot level={level[item.type as ToastType]} /></span>}
        <div className="adv:flex adv:min-w-0 adv:flex-1 adv:flex-col adv:gap-1">
          <BaseToast.Title className="adv:m-0 adv:type-body-ui adv:font-medium adv:text-ink" />
          <BaseToast.Description className={cx(text.muted, "adv:m-0 adv:type-body-sm")} />
        </div>
        {/* Taking the action answers the toast, so it leaves: "Undo" should not stay on screen after undoing. */}
        <BaseToast.Action render={<Button variant="secondary" size="sm" />} onClick={() => toast.close(item.id)} />
        <BaseToast.Close render={<Button variant="ghost" size="sm" icon="close" aria-label={t.dismiss} />} />
      </BaseToast.Content>
    </BaseToast.Root>
  ));
}

/** Render once near the app root. Toasts stack bottom-right and expand on hover or focus. On phones they sit above the floating primary action. */
export function Toaster({ limit = 3, timeout = 5000 }: { limit?: number; timeout?: number }) {
  const shell = React.useContext(ShellRootContext);
  return (
    <BaseToast.Provider toastManager={toast} limit={limit} timeout={timeout}>
      <BaseToast.Portal container={shell ?? undefined}>
        <BaseToast.Viewport className="adv:fixed adv:right-4 adv:bottom-[calc(var(--adv-shell-clear,var(--adv-shell-bottom,0px))+var(--adv-space-2))] adv:z-(--adv-layer-toast) adv:w-[calc(100vw-2rem)] adv:medium:right-8 adv:medium:bottom-8 adv:medium:w-95">
          <ToastList />
        </BaseToast.Viewport>
      </BaseToast.Portal>
    </BaseToast.Provider>
  );
}
