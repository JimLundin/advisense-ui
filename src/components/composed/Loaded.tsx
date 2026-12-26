import * as React from "react";
import { cx, rhythmGap } from "../../recipes";
import { own, type PartProps } from "../../lock";
import { useBusy } from "../../hooks";
import { useStrings } from "../../provider";
import { Button } from "../base/Button";
import { Skeleton } from "../base/Feedback";
import { Grid } from "../base/Page";
import { Alert } from "./Alert";

export interface LoadedProps<T> extends PartProps {
  /** What was read. Undefined until it is there. */
  data: T | undefined;
  /** Why it could not be read: what your data library gives, or undefined. It has to be passed, so that a failed read never looks like nothing. */
  error: unknown;
  /** Draws the data. It is not called without any. */
  children: (data: T) => React.ReactNode;
  /** Reads it again. The notice then has "Try again". Return a promise to show that it is on its way. */
  onRetry?: () => void | PromiseLike<unknown>;
  /** Says in the reader's words why it failed: "You may not see the finance data. Erik Holm can give you access." Without it, or when it gives undefined, there is only the title. Don't show a server's own text. */
  explain?: (error: unknown) => string | undefined;
  /** Shown in place of a list with nothing in it: usually an Empty. */
  empty?: React.ReactNode;
  /** The outline of what is coming: "rows" (default) for a list or text, "figures" for a row of key figures, "block" for a chart or a table. */
  shape?: "rows" | "figures" | "block";
}

/** Under a third of a second nothing is shown: a placeholder that only flashes is worse than none. */
const PATIENCE = 300;

/** What is coming, for screen readers from the start and for the eye a moment later. */
function Coming({ shape }: { shape: NonNullable<LoadedProps<unknown>["shape"]> }) {
  const t = useStrings();
  const [shown, setShown] = React.useState(false);
  React.useEffect(() => {
    const wait = setTimeout(() => setShown(true), PATIENCE);
    return () => clearTimeout(wait);
  }, []);
  return (
    <>
      <span role="status" className="adv:sr-only">{t.loading}</span>
      <div aria-hidden className={shown ? "adv:w-full" : "adv:invisible adv:w-full"}>
        {shape === "figures" ? <Grid tile="sm" gap="sm">{[0, 1, 2, 3].map((i) => <Skeleton key={i} shape="block" />)}</Grid>
          : shape === "block" ? <Skeleton shape="block" />
            : <div className="adv:flex adv:flex-col adv:gap-3">{["100%", "85%", "92%", "60%"].map((width) => <Skeleton key={width} width={width} />)}</div>}
      </div>
    </>
  );
}

/**
 * What an app reads, in all the states it can be in: on its way, failed, nothing, or there. A failed read says so and never
 * looks like an empty list. When a later read fails, what was there stays, under a notice that it may be old.
 */
export function Loaded<T>({ data, error, children, onRetry, explain, empty, shape = "rows", ...rest }: LoadedProps<T>) {
  const t = useStrings();
  const [again, retry] = useBusy(onRetry);
  const failed = error !== undefined && error !== null && error !== false;
  const there = data !== undefined;
  return (
    <div aria-busy={(!there && !failed) || undefined} className={cx("adv:flex adv:w-full adv:min-w-0 adv:flex-col", rhythmGap)} {...own(rest)}>
      {failed && <Alert tone={there ? "warning" : "error"} title={there ? t.mayBeOld : t.notRead} actions={onRetry && <Button size="sm" variant="secondary" icon="refresh" loading={again} onClick={retry}>{t.tryAgain}</Button>}>{explain?.(error)}</Alert>}
      {there ? (empty !== undefined && Array.isArray(data) && data.length === 0 ? empty : children(data)) : !failed && <Coming shape={shape} />}
    </div>
  );
}
