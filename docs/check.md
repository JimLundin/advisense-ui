# The check for apps

The library decides how things look. An app can still go around it: a `<div>` with a style, a CSS file, a top bar without "Sign out". This check finds that and fails, so that it is caught with the tests and not by someone who uses two apps.

```bash
npx advisense-check            # src and index.html
npx advisense-check src        # or the folders you name
npx advisense-check --latest   # also asks GitHub whether there is a newer version
```

Where the library is copied into the app instead of installed, copy `dist/check.mjs` with it and run `node path/to/check.mjs`. It is one file and needs Node 20. Put it in the app's `test` script.

`dist/check-small.mjs` is the same check in 8 KB instead of 315, for an app whose repository can't hold a large one. It takes its parser from the app: `npm install --save-dev @babel/parser`.

## What it finds

| Finding | Do instead |
| --- | --- |
| HTML elements of your own: `<div>`, `<p>`, `<button>`, `<table>` | The part it names. Marks inside a line (`<strong>`, `<br>`) are fine |
| `className` or `style`, on anything | A variant of the part |
| CSS of your own, in files and in `<style>` | Nothing: only the margin and height of the page and `isolation` on `#root` are left to an app |
| A colour in the code | The parts have the colours |
| Another library that draws: Base UI, Recharts, an icon set, Tailwind | The library's own part |
| An `AppShell` with `navigation` but without `search`, `apps` or `account` | Give it all three |
| A `CommandDialog` | `search` of AppShell |
| `toast` without a `Toaster` | Put one in the AppShell |
| An older version of the library than the check | Take both from the same version |

It reads the code and doesn't run it. Tests, type files and the library's own copy are left out. It can't see whether a page makes sense: that is what [How our apps behave](apps.md) is for.

## When the library lacks something

Ask for it first. Until it is there, say why on the line, or alone on the line above:

```tsx
{/* advisense-allow: the place where the voice panel is drawn, it has no look */}
<div ref={setPlace} />
```

In CSS, the comment stands right before the rule. A comment without a reason counts as a finding. It may start with a capital letter, or with a sentence of your own before it, where the rules for comments ask for that.
