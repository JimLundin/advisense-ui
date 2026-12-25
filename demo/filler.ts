import type { FillHandler } from "@advisense/ui";
import { pretendRecorder } from "./recorder";

/**
 * Demo: stands in for an app's AI. It "understands" every text the same way: `known` says what goes in the field with that label. A real one is in
 * docs/components/Form.md.
 */
export const pretendFill = (known: Record<string, unknown>, message?: string): FillHandler => async ({ fields }) => {
  await new Promise((done) => setTimeout(done, 1400));
  return { values: Object.fromEntries(fields.filter((f) => f.label in known).map((f) => [f.name, known[f.label]])), message };
};

/** A recorder for each form, that always hears the same sentence. */
export const pretendVoice = (sentence: string) => () => pretendRecorder(sentence);
