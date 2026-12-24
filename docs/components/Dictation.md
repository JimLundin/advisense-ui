# Dictation

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Speaking instead of typing. A microphone in the box itself, so that it is as easy to find as the text: in the `actions` of a [Textarea](Textarea.md), or the `actionsAfter` of a [MessageBar](MessageBar.md).

```tsx
<MessageBar label="Ask the assistant" onSend={send} actionsAfter={<Dictation {...recorder} />} />

<Field label="What should change?">
  <Textarea actions={<Dictation {...recorder} />} />
</Field>
```

- **The app records and turns speech into text.** The library has no microphone and calls no service. Each step is a promise from the app, and the control shows how far it has come: starting, listening with the time and how loud it is, turning speech into text, and what went wrong.
- **The text is added at the cursor,** or at the end if nobody has been in the box. Nothing that is written is replaced, not even a selection, and one can go on typing meanwhile. With a mouse and keyboard, Undo takes it away again.
- **Nothing is sent by itself.** The person reads the text and presses Send. While they speak, a MessageBar has no send button and Enter does nothing.
- **What was said is not lost.** If `onStop` fails, "Try again" calls it once more, so keep the recording until it has worked, or until `onDiscard`.
- **The microphone is never left on.** `onDiscard` is also called when the control leaves the page while it is in use. Turn the microphone off in `onStop` and in `onDiscard`, also when `onStart` has not finished yet.
- **What goes wrong is said in one row,** the one the recording had, so nothing on the page moves. What to do about it follows in the same row where there is room, and is always read to a screen reader. In a MessageBar the row takes the place of an empty box; × gives the box back.
- **Blocked:** the browser's own error (`NotAllowedError`) is enough for the right message. Pass on the error from `getUserMedia` as it is.
- In a [Form](Field.md), turn Save off while your recorder runs. What has not become text yet is not in the form.
- Say in the app where the recording goes and how long it is kept. That is not something the control can know.
- Leave it out where the browser can't record (`navigator.mediaDevices` is missing, for example on a page without https).

**Not for** a search box or another field of one line: a phone's own keyboard has a microphone for those. Nor for spoken commands.

## A recorder

A plain one, with what browsers have built in. `transcribe` is the app's own call to its service.

```tsx
function createRecorder(transcribe: (audio: Blob) => Promise<string>) {
  let round = 0, stream: MediaStream | undefined, recorder: MediaRecorder | undefined, audio: AudioContext | undefined;
  let meter: AnalyserNode | undefined, done: Promise<Blob> | undefined;
  const release = () => { stream?.getTracks().forEach((track) => track.stop()); void audio?.close(); stream = audio = meter = undefined; };
  return {
    async onStart() {
      const mine = ++round;
      const opened = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (mine !== round) { opened.getTracks().forEach((track) => track.stop()); return; } // thrown away meanwhile
      stream = opened;
      audio = new AudioContext();
      meter = audio.createAnalyser();
      audio.createMediaStreamSource(stream).connect(meter);
      const parts: Blob[] = [], current = recorder = new MediaRecorder(stream);
      current.ondataavailable = (event) => parts.push(event.data);
      done = new Promise((ready) => { current.onstop = () => ready(new Blob(parts, { type: current.mimeType })); });
      current.start();
    },
    async onStop() {
      if (recorder?.state === "recording") recorder.stop();
      const blob = await done!; // the same recording if this is a second try
      release();
      return transcribe(blob);
    },
    onDiscard() { round++; if (recorder?.state === "recording") recorder.stop(); release(); },
    getLevel() {
      if (!meter) return 0;
      const wave = new Float32Array(meter.fftSize);
      meter.getFloatTimeDomainData(wave);
      return Math.min(1, Math.sqrt(wave.reduce((sum, v) => sum + v * v, 0) / wave.length) * 5);
    },
  };
}
```

Make it once for each box, with `useState(() => createRecorder(transcribe))`, not on every render.

## Parts and props

<!-- parts: Dictation -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Dictation

Speaking instead of typing: a microphone button in the box it writes in. It shows that it listens, for how long and how
loud, then adds what was said at the cursor. It never replaces what is written and sends nothing. The app
records and turns speech into text; this shows how far it has come. Put it in the `actions` of a Textarea or the `actionsAfter` of a MessageBar.

| Prop | Type | |
| --- | --- | --- |
| `onStart` (required) | `() => PromiseLike<unknown>` | Start recording. Return the promise of the microphone: it is done when recording has begun. If it fails, the person is told why (blocked, none found, or did not start). |
| `onStop` (required) | `() => PromiseLike<string>` | Stop recording, and return a promise of what was said, as text. Keep the recording until this has worked: if it fails, "Try again" calls it once more. |
| `onDiscard` (required) | `() => void` | Stop recording and throw it away. Also called when the control leaves the page while it is in use, so the microphone is never left on. |
| `getLevel` | `() => number` | How loud it is now, from 0 to 1. Read ten times a second while recording, for the moving line that shows the microphone hears something. Without it the word "Listening" stands there. |
| `maxSeconds` | `number` | The longest recording, in seconds. It is shown beside the time, and then the recording stops as if "Done" was pressed. |

Also takes `id` and `data-` attributes.

<!-- /parts -->
