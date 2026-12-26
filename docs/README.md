# Advisense UI documentation

This folder is the complete reference for the library. It does not depend on any external tool.

- [Brand foundations](brand/foundations.md): logo, colour, typography, icons, imagery, the information panel and interface rules. This is the brand guide written down as a working system.
- [Engineering](engineering.md): principles, build, usage in an app and how to change the design.
- [Decisions](decisions.md): why things are the way they are, including brand interpretations and provisional values.
- [How components compose](composition.md): the three layers (frame, surfaces, content), what each adapts to, and the rules that keep components from reaching into each other.
- [Screens and form factors](adaptive.md): the size classes, what each form factor gets (phones, foldables, sideways phones, tablets, laptops, desktops) and the rules for apps.
- [Styles](styles.md): the app look, which is the default, and the public look, and which one to use.
- [Motion](motion.md): what moves, how, and the rules for it.
- [How our apps behave](apps.md): agents do the work and people give, review and approve it; where things open, how they save, what to show when something is missing, and on a phone.
- [The check for apps](check.md): one command that says where an app goes around the library.
- [Conversations and agents](conversations.md): how a chat with an assistant, its steps and its questions are built up from the parts, and which part shows what.
- [Accessibility and themes](accessibility.md): what is built in, what an app must do, the dark theme, what is tested and what has never been verified.
- [Components](components/README.md): a guide for each component.
- Previews: `docs/previews/<Name>.html` are live examples. Run `npm run gallery` and open `dist/gallery/index.html` to see them all, in light and dark.
- Demo apps: `npm run demo` builds five demo apps and a device lab into `dist/demo/` (see [Screens and form factors](adaptive.md)).
- Tokens: `tokens/tokens.json` holds every design value.
- Logos: `docs/brand/logos/` has the logo and symbol as SVG, black and white.
