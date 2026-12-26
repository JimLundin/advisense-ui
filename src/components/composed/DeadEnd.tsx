import * as React from "react";
import { own, type PartProps } from "../../lock";
import { HomeContext } from "../../contexts";
import { useBusy } from "../../hooks";
import { useStrings } from "../../provider";
import { Button } from "../base/Button";
import { Empty } from "../base/Feedback";
import { Page } from "../base/Page";

export interface DeadEndProps extends PartProps {
  /** Why one can't go on: this person may not open it ("noAccess"), there is no such page ("notFound"), or the app broke ("error"). Sets the icon and the words. */
  kind: "noAccess" | "notFound" | "error";
  /** Other words than the usual ones, when the page knows more: "Payroll isn’t open to you". */
  title?: string;
  /** What to do about it: who can give access, what still works. */
  description?: string;
  /** Tries again. For "error" it loads the page again when nothing is given. */
  onRetry?: () => void | PromiseLike<unknown>;
  /** Other ways on, before the one to Home: one Button. */
  actions?: React.ReactNode;
}
const icons = { noAccess: "lock", notFound: "explore_off", error: "error" } as const;

/** A whole page for when one can't go on. It says why, in the same words in every app, and always has a way out: Home, where the AppShell around it leads there. */
export function DeadEnd({ kind, title, description, onRetry, actions, ...rest }: DeadEndProps) {
  const t = useStrings();
  const home = React.useContext(HomeContext);
  const words = t.deadEnd[kind];
  const retry = onRetry ?? (kind === "error" ? () => window.location.reload() : undefined);
  const [again, run] = useBusy(retry);
  return (
    <Page position="center" {...own(rest)}>
      <Empty titleAs="h1" icon={icons[kind]} title={title ?? words.title} description={description ?? words.description}
        actions={(retry || actions || home) && <>
          {retry && <Button icon="refresh" loading={again} onClick={run}>{t.tryAgain}</Button>}
          {actions}
          {home && <Button variant={retry || actions ? "secondary" : "primary"} href={home}>{t.toHome}</Button>}
        </>} />
    </Page>
  );
}
