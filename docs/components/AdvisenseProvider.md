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

Providers nest: an inner one inherits what it does not set.

## Parts and props

<!-- parts: AdvisenseProvider -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### AdvisenseProvider

Put once around the app. Nested providers inherit what they don't set.

| Prop | Type | |
| --- | --- | --- |
| `link` | `LinkComponent` | The app router's link, so navigation does not reload the page. Next.js: `link={NextLink}`. React Router: `link={({ href, ...rest }) => <RouterLink to={href} {...rest} />}`. Default: a plain `<a>`. |
| `strings` | `Partial<Omit<Strings, "status" \| "rating" \| "dictation" \| "state">> & { status?: Partial<Strings["status"]>; rating?: Partial<Strings["rating"]>; dictation?: Partial<Strings["dictation"]>; state?: Partial<Strings["state"]> }` | Translations or other wording. Give only the strings that change; the rest stay English. |

<!-- /parts -->
