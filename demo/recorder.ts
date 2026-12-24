/**
 * Demo: stands in for an app's recorder, so the demos need no microphone and no service. It hears nothing and always "understands" the same
 * sentence. A real one is in docs/components/Dictation.md.
 */
export function pretendRecorder(sentence: string) {
  const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
  let step = 0;
  return {
    onStart: () => { step = 0; return wait(200); },
    onStop: async () => { await wait(1200); return sentence; },
    onDiscard: () => {},
    /* Words of a few steps with short pauses between them. */
    getLevel: () => { step++; return step % 13 > 9 ? 0.04 : 0.35 + 0.3 * Math.sin(step * 1.7) + 0.25 * Math.sin(step * 0.6); },
    maxSeconds: 120,
  };
}
