import type { FillHandler } from "@advisense/ui";
import { hear, onlySaid } from "./feedback";
import { pretendRecorder } from "./recorder";

/**
 * Demo: stands in for an app's AI. It "understands" every text the same way: `known` says what goes in the field with that label. A real one is in
 * docs/components/Form.md.
 */
export const pretendFill = (known: Record<string, unknown>, message?: string): FillHandler => async ({ text, fields }) => {
  await new Promise((done) => setTimeout(done, 1400));
  hear(text);
  /* Said about the form, not for it: there is nothing to fill in. */
  if (onlySaid(text)) return { values: {}, message: "Thank you, that helps. The people who build this form see what you wrote." };
  return { values: Object.fromEntries(fields.filter((f) => f.label in known).map((f) => [f.name, known[f.label]])), message };
};

/** A recorder for each form, that always hears the same sentence. */
export const pretendVoice = (sentence: string) => () => pretendRecorder(sentence);
