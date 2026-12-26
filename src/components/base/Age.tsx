import * as React from "react";
import { agoIn, formatDateTime } from "../../format";
import { own, type PartProps } from "../../lock";
import { useStrings } from "../../provider";

export { formatAmount, formatDate, formatDateTime, type FormatAmountOptions, type FormatDateTimeOptions } from "../../format";

export interface AgeProps extends PartProps {
  /** When it was: a Date, milliseconds, or an ISO text from a server. */
  date: Date | number | string;
}

/** How long ago something was: "now", "5 min", "5 h", "3 d", and its date after a week. It keeps itself up to date, and shows the date and time on hover. */
export function Age({ date, ...rest }: AgeProps) {
  const t = useStrings();
  const [now, setNow] = React.useState(Date.now);
  React.useEffect(() => {
    const clock = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(clock);
  }, []);
  const at = new Date(date);
  if (Number.isNaN(at.getTime())) return null;
  return <time dateTime={at.toISOString()} title={formatDateTime(at)} className="adv:whitespace-nowrap" {...own(rest)}>{agoIn(t.age, at, now)}</time>;
}
