# Motion

Things move so that one sees where they come from and where they go. All of it is in the components: an app writes nothing for it and can't switch it off. Both styles have the same motion. The style guide says nothing about motion, so this is ours.

## What moves

| What | How |
| --- | --- |
| Menus, popovers, lists of options | Grow out of what opened them and go back into it. |
| `Dialog`, `AlertDialog`, `CommandDialog` | The same. The trigger fades out while its dialog is open, because it became the dialog. A dialog that the app opens itself grows out of what was pressed just before. Opened by a shortcut, it rises a little in its place, or from the bottom edge on a phone. |
| `Sheet` | Comes from its edge, stays under the finger that pulls it, and leaves at the speed the finger gave it. The scrim clears as it goes. |
| `Form`, the pill that fills it in | Grows into its box from where it stands and back. Light passes over the form while the AI works, and the values come in from the top. |
| `Accordion`, `Collapsible`, `FileDiff`, `Activity`, `Timeline` details | The room opens and closes. What is in it stands still and fades. |
| Content that comes or goes in an open dialog or sheet | The surface goes to its new height. |
| `Question` | Folds to its answer when it is answered, and makes room for one's own words. What it asked fades out, and then the answer fades in. |
| `MessageBar` | Grows and shrinks at its upper edge for a file, answers or a recording. The field stays where it is, and a `Question` that lies against the box goes along with it. |
| A conversation: a `Page` with a `MessageBar` | What stays goes to its new place when a message or a question comes or goes, and what is new fades in and comes up with it. A question that was one with the box goes down behind it. |
| `Plan`, `Timeline` | When a step changes, its sign comes in, the line fills down to the next one, and what it gave makes its own room. New steps fade in. When all is done, a Plan folds to its line. |
| `AppShell`, the side column | Its edge travels, and what is in it is covered or uncovered where it stands. The page has its new width at once and goes along, so no line breaks anew on the way. |
| `Alert`, the message under a `Field`, the folded side of `Columns` | What is below goes down to make room, and comes up again. |
| `List`, `Board`, `FileUpload` | Rows go to their new places. A new one fades in, one that left fades out where it stood. |
| `Tabs`, `ToggleGroup` | The mark slides from the old choice to the new one. |
| `Switch`, `Button` | The knob slides. A button gives way a little under a press; one that opens something doesn't, because what opens is measured from it. |
| `SplitView`, one pane at a time | The detail comes in from the right over the list, and Back takes it out the same way. One that was scrolled fades out under the top bar. |

## What doesn't

Tables, charts, what is typed and what is scrolled. A list whose whole content is replaced (another filter, another page) is simply there. A select list that lies over its control only settles.

## Rules

1. **Springs, not durations.** `tokens.json` ("motion") has four, written as in SwiftUI with a response and a damping: `move` for what changes place or size, `quick` for the answer to a press, `open` for what grows, `edge` for what stands at an edge of the screen. The last doesn't swing, because that would show a gap. A `Question` on its way to the message box follows `edge` too, played by `src/joining.ts` because the place it goes to can move. The generator writes each as a duration, `--adv-motion-<name>`, and a `linear()` curve, `--adv-motion-<name>-ease`.
2. **It can be turned round.** Whatever is pressed on the way takes effect at once, from the place where things are.
3. **What closes stays solid on its way** and goes at the end. Two texts are never read through each other.
4. **Text never breaks anew on the way.** Things are scaled, moved or uncovered, never squeezed.
5. **What is pressed stays under the finger.** A press never moves the thing that was pressed, and what it makes room for goes in below it. "First" and "last" in a row are `begins:` and `ends:` (base.css) and not `first:` and `last:`: an open menu puts empty parts beside its trigger.
6. **Nothing waits for it.** Focus, state and events are where they will be from the start. What is shown on its way out can't be reached, by pointer, keyboard or screen reader.
7. **Less motion.** For a reader who asks for less motion nothing travels or changes size on the way: what opens and closes fades in its place, and the rest is there at once.

## Where it is

| | |
| --- | --- |
| `tokens/tokens.json`, "motion" | The springs and the fades |
| `src/styles/motion.css` | What CSS can do alone: one utility for each kind (`move-pop`, `move-dialog`, `move-sheet`, `move-scrim`, `move-fold`, `move-turn`, `move-knob`, `move-press`, `move-marks`, `move-in`) |
| `src/motion.ts` | What has to be measured first: `useGrowth`, `useMorph`, `useSmoothHeight`, `useRooms`, `useMovingRows`, `useConversation`, `useSlidingMark`, `useViews`, `useFoldingColumn` |
| `tests/steady.mjs` | Nothing jumps: opens every menu and list in every preview, and presses through what makes room |
| `tests/motion.mjs` | Starts where it was, ends where it belongs, can be turned round, leaves nothing behind |

A new part uses one of these. If it needs a kind of its own, that goes in the same two files.

## Limits

- The message box changes in whole pixels. A page can only scroll by those, and the question against it would otherwise stand off by a part of one.
- A movement that is turned round keeps its place but not its speed: a browser starts the curve again from zero.
- A browser without `linear()` (Safari before 17.2, Firefox before 112) shows what CSS moves at once.
- On an iPhone, a swipe from the edge of the screen brings its own movement. `SplitView` then adds none, where the browser says so.
- Not checked on a real phone by the tests.
