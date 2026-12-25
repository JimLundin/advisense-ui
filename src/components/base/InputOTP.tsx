import * as React from "react";
import { OTPField as BaseOTPField } from "@base-ui/react/otp-field";
import { cx, controlBox, controlSquare } from "../../recipes";
import { own, type Locked } from "../../lock";
import { useStrings } from "../../provider";

export interface InputOTPProps extends Locked<BaseOTPField.Root.Props> {
  /** Characters, usually 6. A separator is drawn in the middle for even lengths. */
  length: number;
}
/** One-time code entry, one square per character, in Source Code Pro. Paste fills every box. The boxes narrow to share a row that is too short for them. */
export function InputOTP({ length, ...rest }: InputOTPProps) {
  const t = useStrings();
  const half = length % 2 === 0 ? length / 2 : -1;
  return (
    <BaseOTPField.Root length={length} className="adv:flex adv:w-fit adv:max-w-full adv:items-center adv:gap-2" {...own(rest)}>
      {Array.from({ length }, (_, i) => (
        <React.Fragment key={i}>
          {i === half && <BaseOTPField.Separator className="adv:h-px adv:w-3 adv:flex-none adv:bg-ink" />}
          <BaseOTPField.Input aria-label={i === 0 ? undefined : t.characterOf(i + 1, length)}
            className={cx(controlBox, controlSquare.lg, "adv:min-w-0 adv:flex-[0_1_var(--adv-control-lg)] adv:px-0 adv:text-center adv:type-headline-xs adv:font-mono")} />
        </React.Fragment>
      ))}
    </BaseOTPField.Root>
  );
}
