# AdvisenseProvider

App-wide settings, given once at the root. Optional: without it links are plain `<a>` elements and the wording is English.

```tsx
import NextLink from "next/link";
import { AdvisenseProvider } from "@advisense/ui";

<AdvisenseProvider link={NextLink} strings={{ locale: "sv-SE", close: "Stäng", previousPage: "Föregående sida" }}>
  <App />
</AdvisenseProvider>
```

## `link`: the app router's link
Every link the library draws goes through this component: NavBar, SideNav, the AppShell bars, Breadcrumb, Footer, Card, Tile, ListItem, Button with `href`, Link, and the link items of menus. With a router's link here, navigation does not reload the page.

- Next.js: `link={NextLink}`. Do this in a file with `"use client"`, because a component is passed as a prop. The library's own modules are already marked.
- React Router: `link={({ href, ...rest }) => <RouterLink to={href} {...rest} />}`.
- It receives `href`, `className` and every other anchor prop, and must pass them all on to the element it renders.

Inside the library, components never write `<a>`: they render `Anchor` or `Pressable` from `src/provider.tsx`, and `npm run check` fails on a plain `<a>`.

## `strings`: the library's own words
Everything the library shows or announces by itself: "Menu", "More", "Close", "Previous page", "3 of 12", "(optional)", "Select all rows", the default status names, the footer tagline. Give only the strings that change. The full list with its English defaults is the `Strings` type in `src/provider.tsx`.

- `locale` (default `en-GB`) is used for the dates and numbers the library formats itself: calendar day names, chart values; and to read and show numbers in NumberField and Slider.
- Some strings are functions, because word order differs between languages: `pageOf: (page, count) => `${page} av ${count}``.
- Labels a component already takes as props (`backLabel`, `skipLabel`, `label`) win over the provider.

## `onFill` and `createRecorder`: forms that fill themselves in
Connect the app's AI and its recorder here, and every Form can be written or talked to. See [Form](Form.md#filling-in-from-words).

Providers nest: an inner one inherits what it does not set.

## Parts and props

<!-- parts: AdvisenseProvider -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### AdvisenseProvider

Put once around the app. Nested providers inherit what they don't set.

| Prop | Type | |
| --- | --- | --- |
| `link` | `LinkComponent` | The app router's link, so navigation does not reload the page. Next.js: `link={NextLink}`. React Router: `link={({ href, ...rest }) => <RouterLink to={href} {...rest} />}`. Default: a plain `<a>`. |
| `strings` | `GivenStrings` | Translations or other wording: any of the words in `Strings`, and any part of a group in it (`status`, `rating`, `state`, `dictation`, `fill`). The rest stay English. |
| `onFill` | `FillHandler` | The app's AI, connected once: every Form then has a pill floating over it to write or talk to it, and is filled in from it. See the guide of Form. Keep it outside the component, or in `useCallback`. |
| `createRecorder` | `() => Recorder \| undefined` | Makes a recorder (what a Dictation takes), so that one can talk to the forms too. Called once for each form. Return undefined where the browser can't record. |

### Type Recorder

What an app needs to record speech, as Dictation takes it.

| Prop | Type | |
| --- | --- | --- |
| `onStart` (required) | `() => PromiseLike<unknown>` | Start recording. Return the promise of the microphone: it is done when recording has begun. If it fails, the person is told why (blocked, none found, or did not start). |
| `onStop` (required) | `() => PromiseLike<string>` | Stop recording, and return a promise of what was said, as text. Keep the recording until this has worked: if it fails, "Try again" calls it once more. |
| `onDiscard` (required) | `() => void` | Stop recording and throw it away. Also called when the control leaves the page while it is in use, so the microphone is never left on. |
| `getLevel` | `() => number` | How loud it is now, from 0 to 1. Read ten times a second while recording, for the moving line that shows the microphone hears something. Without it the word "Listening" stands there. |
| `maxSeconds` | `number` | The longest recording, in seconds. It is shown beside the time, and then the recording stops as if "Done" was pressed. |

<!-- /parts -->
