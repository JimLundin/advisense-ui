# Changelog

Versions before 0.8.0 are described in the pull requests and in [docs/decisions.md](docs/decisions.md).

## 0.54.0 (2026-12-26)

Reports by agents: graphs that stand in the middle and can be pressed, and small marks for sources. An app that has its own mark for a source replaces it with `sources` on `Markdown`, or with `Citation`.

### Added
- **`Citation`:** a small mark in a line of text that opens its sources where one reads. It does not make the line taller, and several sources stand in one mark. See [Citation](docs/components/Citation.md).
- **`Markdown`:** `sources` turns [1], [^1] and [1, 3] in the text into such marks, also in the boxes of a graph. `getNodeDetails` gives a box of a graph more to open.
- **`NodeGraph`:** a box with `sources` or `details` opens them beside it. `value`, `defaultValue` and `onValueChange` choose a box, as in `Matrix`.
- New string: `sourcesNamed`.

### Changed
- **`NodeGraph`:** stands in the middle of its place instead of at the left. Without a `direction` it leads down or to the right, whichever makes it lower. Before, it always led down when there was room; `direction="down"` keeps that.
- **`Markdown`:** a link that is only a number of one or two digits, `[1](https://…)`, is a mark for a source.

## 0.53.0 (2026-12-26)

The side column can be collapsed, and begins at the top of the window. An app that upgrades changes nothing.

### Changed
- **`AppShell` on laptops and desktops:** the logo, the app name, the app's own actions, search, "Your apps" and the person's menu stand at the head of the side column. There is no bar across the page any more, so the page has the whole height. An app without `navigation` or with its own `header` looks as before.
- **`primaryAction`** stands after the destinations in the side column. On a page without one there is no gap above them.
- **The rail** is 96px wide from 600px up, and a name of several words takes two lines.

### Added
- **A button that collapses the side column** to the rail and brings it back. The browser remembers it for every app at the same address. Its words are `collapseSidebar` and `expandSidebar` in the provider's `strings`.

### Fixed
- **The rail** cut off names from about 12 letters, such as Requirements.

## 0.52.1 (2026-12-26)

Two faults that made a page wider than the screen. An app changes nothing.

### Fixed
- **`Toolbar`** in the `actions` of a Page or a Section had no width, and its filters stood outside the screen. It is now as wide as what is in it.
- **`CollapsibleTrigger` with `variant="row"`, `Stack` in a row:** a long name without spaces breaks, instead of making the page wider than a phone. Tags, statuses and buttons beside it keep their width.

## 0.52.0 (2026-12-26)

What an app that watches alerts still did by itself. An app that upgrades changes nothing, and can take out its own rules for the scrollbar gutter, numbered lists and timestamps.

### Added
- **`List`:** `numbered` numbers the rows, for the sources that a text refers to.
- **`formatDateTime`:** the brand date with the time, and with the time zone when one is given: 2026 / 12 / 21, 14:05 UTC.

### Fixed
- **`Tabs`, `ToggleGroup`:** in a row that scrolls sideways, the chosen one is in view when the page opens, when it is chosen, and when the row gets another width. It could stand out of sight on a phone.
- **The page** keeps the room of its scrollbar free where bars take up room (Windows), so nothing moves aside between a short page and a long one, or when a dialog opens over a short one.
- **`AppShell` search, `CommandDialog`:** the box has the focus at once, so what is typed right after Ctrl K is not lost.

## 0.51.1 (2026-12-26)

No line through a question that has become one with the box. An app that upgrades changes nothing.

### Fixed
- **`Question` with a `MessageBar`:** where the two met between two pixels, the page showed through as a line, most often at the end of a page. The question now goes on behind the box.
- **One colour from top to bottom.** The question and the box each let through what lay behind them, and that was not the same: text and the fade of the page showed in the lower part only. As one box they are opaque, in one colour, and the line at the sides goes all the way round.
- **On the way there** each stays a whole box with its own corners and shadow until 8px are left. Before, their shadows ended in a hard edge across the page.

## 0.51.0 (2026-12-26)

A plan that a person agrees to starts where it stands. An app that upgrades changes nothing, and gets colour on its steps. To use it, put a `Plan` where a `Timeline` of waiting steps and an `Activity` with the running ones stood.

### Added
- **`Plan`:** the steps of a piece of work, the same ones from the suggestion to the end. A line over them says how far all of it has come and for how long. When all is done they fold to that line. See [Plan](docs/components/Plan.md).
- **Three more states** for `TimelineItem`, `Activity`, `WorkStatus`, `NodeGraph` and `Plan`: `suggested`, `flagged` (done, with something to check) and `skipped`. An app that has a table with an entry for every `WorkState` has to add them. New strings: `state.suggested`, `state.flagged`, `state.skipped` and the group `plan`.

### Changed
- **States have colour:** blue for what is going on, green for done, yellow for what a person should look at, red for failed, the same as the dots of `WorkStatus`. All but the usual ones are also written beside the title of a step.
- **`TimelineItem`:** the line between two events has no gaps, and with a `state` it fills as the steps are done. A step to come shows its number instead of a clock.
- **`TimelineItem`:** what a step gives makes its own room, instead of moving what is below at once.

## 0.50.0 (2026-12-26)

Every example clicked through, with an eye on how things move. An app changes one thing: `primaryAction={null}` on pages without a main action, where it left the prop out.

### Added
- **`AppShell`:** `primaryAction` takes `null` on a page that has none, in an app where other pages do. Its place beside the navigation stays free, also when such a page is the first one opened, so the destinations no longer move by 52px on the way to the next.

### Fixed
- **A conversation (`Page` with a `MessageBar`)** moves as one: what stays goes to its new place when a message or a question comes or goes, and what is new comes up with it. Everything jumped before, by more than 100px after an approval. A question that was one with the box goes down behind it.
- **`SplitView`, one pane at a time:** a detail that was scrolled no longer runs over the top bar on its way out.
- **The box that fills in a form, `Dialog`, lists:** when they get smaller at the end of a page, the page no longer jumps up first.
- **`Toaster`:** notices stand above the box that fills in a form. On a phone they covered it.
- **`Command`:** the line with keyboard hints is left out on touch screens.

## 0.49.1 (2026-12-26)

Scrolling no longer hitches on a phone. An app that upgrades changes nothing.

### Fixed
- **`MessageBar`:** on a page that ends with one, scrolling held back or stopped while the browser's own bar went away or came back. The page kept the last text above the box in place each time the window changed its height, against the finger. It now leaves the page alone when only the browser's bar moves.

## 0.49.0 (2026-12-26)

The person's menu works by keyboard, and what three apps missed when they took in the shared frame. An app that upgrades changes nothing.

### Added
- **`AppShell`:** `account.name` can be left out by an app that can't read who is signed in. A person icon and "Your account" show instead. New string: `yourAccount`.
- **`Announce`:** says a state aloud to a screen reader and draws nothing, for what an app shows by other means.
- **`dist/check-small.mjs`:** the check for apps without its parser, for a repository that can't hold the large file. It uses the app's own `@babel/parser`. See [The check for apps](docs/check.md).

### Fixed
- **`AppShell`:** the menu from `account` opens with Enter and Space, and a screen reader hears a button instead of an image. The accessibility check now fails on anything that opens a menu or a panel without being a button.
- **`Avatar`:** as the button of a menu or popover, it has its name from the portrait in it, so the initials no longer count as a name of their own. On a touch screen it is 48px to press, as other controls are.

### Changed
- **`ListItem`, `Entry`, `Message`, `TimelineItem`, `Board`:** `meta` takes an `Age` too, as the guide said it did, also after a word.
- **`AppShell`:** an app at the address of Home takes its place in "Your apps", instead of standing there twice.
- **`formatAmount`:** when an amount beside larger ones would be written as 0.0M, it and the others get a second digit. `digits` still sets the number.
- **The check for apps:** the comment may start with a capital letter: `Advisense-allow: why`.

## 0.48.3 (2026-12-26)

Filling in forms from words: what the first apps that use it found, and a better box on a phone. An app changes nothing.

### Added
- **`Fieldset`, `Checkbox`, `Switch`:** `hideFill` keeps a whole group, or one of them, from the AI, as on a Field.

### Fixed
- **`Form` in a dialog or sheet:** the "Fill in for me" button no longer covers a field. It stands at the right, just above the buttons of the footer. On a page it is at the right too.
- **`Dialog`, `AlertDialog`, `Sheet`:** they stay above a phone's keyboard, with the field one writes in.
- **The box that fills in a form** is one line that grows with the words, has one line around it, and stays above a phone's keyboard. String `fill.label` is shorter. Opened, it has a place of its own and pushes the form up, so the last field can be reached.

## 0.48.1 (2026-12-26)

Scrollbars without arrows on Windows. An app changes nothing.

### Fixed
- **Every part that scrolls** (the page, the panes of a SplitView, dialogs and sheets, lists, tables, text areas): Chromium on Windows and Linux drew an arrow at each end of our thin scrollbar. It is now the bar of a ScrollArea: 8px, a rounded thumb and nothing else. Places that an app scrolls itself get it too. Nothing changes on a Mac, a phone, in Firefox or in a contrast theme.

## 0.48.0 (2026-12-26)

Bars that lead somewhere, and key figures without a hole in the last row. An app that upgrades changes nothing, and can take out its own rules for the columns of key figures.

### Added
- **`Chart`:** `getRowHref` makes each category of a bar chart a link, as in a table. `value`, `defaultValue` and `onValueChange` let a person press one, to filter what stands beside it. By mouse, touch and keyboard. See [When a bar leads somewhere](docs/components/Chart.md#when-a-bar-leads-somewhere). Type `ChartRow`.

### Changed
- **`Grid`:** five and six key figures (`tile="sm"`) fill their rows, as three and four did. Six stand two across on a phone, three on a computer, and six where all fit.

## 0.47.0 (2026-12-26)

Our apps get one frame, and a check that says when an app goes around the library. An app that upgrades keeps working as it is. To follow, give `AppShell` its `search`, `apps` and `account`, and take away what the app drew for them.

### Added
- **`AppShell`:** `search`, `apps` and `account` draw the end of the top bar, the same in every app: search with Ctrl K, "Your apps" with Home first, and the person's menu, which ends in "Sign out". `view` names what is open in the browser's tab.
- **`npx advisense-check`:** finds own HTML, CSS and colours, a missing part of the frame, other libraries that draw, and an old version. Also as one file to copy, `dist/check.mjs`. See [The check for apps](docs/check.md).
- **`Loaded`:** what an app reads, in all its states. The error has to be passed, so a failed read never looks like an empty list.
- **`DeadEnd`:** the page for no access, no such page and an app that broke.
- **`Age`, `formatAmount`, `WorkStatus`:** time passed, large amounts and the states of work, written the same way everywhere.
- **`Section`:** `folds` lets it fold to its title.
- **`Question`, `Answers`:** `explain` says why an answer did not come through.
- **`Empty`:** `titleAs`. Strings: `openSearch`, `yourApps`, `homeApp`, `signOut`, `notRead`, `mayBeOld`, `tryAgain`, `toHome`, `deadEnd`, `age`.
- The first line of `advisense-ui.css` says which version it is.

### Changed
- **`Question`, `Answers`:** when the promise of `onAnswer` is rejected, they say so at the buttons. Take away a toast or notice of your own that says the same.
- **`Markdown`:** a link to another site opens in a tab of its own.
- **`Grid`:** exactly three key figures no longer leave a hole beside the third on a phone.
- **`DropdownMenuLinkItem`:** a check mark with `aria-current`.
- **Example apps:** all three have the same frame, and there is a small "Home".

## 0.46.2 (2026-12-26)

One scrollbar in a ScrollArea. An app changes nothing.

### Fixed
- **`ScrollArea`:** the browser's own scrollbar, on Windows with arrows, stood beside the library's, also when nothing scrolled. It showed wherever scrollbars take up room, with or without a security policy.

### Added
- **Guide:** what [a content security policy](docs/engineering.md#security-policy) has to allow. No part of the library needs `'unsafe-inline'` for styles or scripts.

## 0.46.1 (2026-12-26)

Everything a person writes or says to an agent is feedback. No component changes.

### Changed
- **Guides:** how an app keeps it and tells people so, in [How our apps behave](docs/apps.md#agents-do-the-work), Conversations, MessageBar, Command and Form.
- **Example apps:** all words to agents are kept. The apps say so before one writes, and "Your feedback" shows what is kept, what came of it, and removes it.

## 0.46.0 (2026-12-26)

A total row in tables, and more room to write on a phone. An app changes nothing.

### Added
- **`DataTable`, `Table`:** `total` on a column (`meta.total` in a DataTable) puts a total row under the rows. It is a finished value, or a function of all rows that match the search, on every page. When those are not just the rows in view, the row says how many they are. On a phone each total stands with its label. See [Totals](docs/components/DataTable.md#totals).
- `TableFooter`, for tables built from the parts, and the type `TableTotal`. Strings: `total`, `totalOf`.

### Changed
- **`MessageBar`:** in a narrow place, words that need more than one line get the whole width, and the buttons stand under them. Before, the buttons kept a third of a phone's width beside every line. It goes back to one line when the field is empty.

## 0.45.0 (2026-12-25)

Agents first: a person gives work, reviews it and approves it, and agents do it. The guide [How our apps behave](docs/apps.md#agents-do-the-work) now starts there, and the example apps work that way. Nothing changes in an app that upgrades.

### Added
- **`Facts`:** `before` on an item, the value it had. The row shows a change: what was, struck through, and what it becomes.
- **`Command`, `CommandDialog`:** `onAsk` takes what was written as work for an agent. It is the last choice, and the only one when nothing was found.
- Strings `askAgent`, `valueBefore`, `valueAfter`.

### Changed
- **`MessageBar`:** on a page without messages (`opensAtTop`), the button to the newest message no longer shows.
- **Example apps:** "Engagements" and "Risk workspace" open with what waits for a decision. Each piece of work has a page with the task, the plan, the steps, the result and the question. New pages: Give a task, and what each agent may do. "Tasks" can be given work, and its review ends in a question.
- **Guides:** the examples of AppShell, Board, Empty, MessageBar and Command have agents doing the work.

## 0.44.1 (2026-12-25)

Two faults on phones, reported by an app. An app changes nothing.

### Fixed
- **`Table`, `DataTable`:** in a narrow place, a column without `stacked` stood above the title when other columns had it. It now follows as label and value, as the guide says, and row actions that need a line of their own end the row.
- **`MessageBar`:** a `label` too long for its line was cut off and left a scroll bar under it. It now ends in an ellipsis.

## 0.44.0 (2026-12-25)

Every form can be filled in by writing or saying what one knows. An app connects its AI once, on the provider; until then nothing changes.

### Added
- **`AdvisenseProvider`:** `onFill`, the app's AI, and `createRecorder`, its recorder. With `onFill` every `Form` of two fields or more has a pill floating over it that opens a box to write in, or listens. Light passes over the form while the AI works. The library describes the fields to the AI and puts its answer in them. See [Form](docs/components/Form.md).
- **`Form`:** marks what was filled in until the person changes it, can undo it, and says what didn't fit. It never sends itself. `onFill` for one form in its own way, `hideFill` for a form without it.
- **`Field`:** `hideFill` keeps a value from the AI. Passwords, codes and card numbers are never told.
- **`Dialog`, `Sheet`:** the focus starts in the first field of such a form, not on the pill.
- Types `FillHandler`, `FillRequest`, `FillAnswer`, `FillField`, `FillOption`, `Recorder`. Strings: the group `fill`.

## 0.43.1 (2026-12-25)

What one presses stays under the finger. Every component and example app was used at a phone and a desktop size and recorded frame by frame. An app changes nothing.

### Fixed
- **A button that opens a menu or a popover** jumped up to 16px aside while it was open, and in a `ButtonGroup` it lost its round end. It did so wherever it was the first or last in a row: page and section actions, cards, boards, the top bar.
- **`MessageBar`:** steps or a file opened at the end of a conversation slid up and away from the finger. They now stay, and what is below them moves down.
- **`DataTable`:** in a narrow place, selecting a row pushed the whole table down. The line for the selection now has its room from the start.
- **`Alert`, the message under a `Field`, the folded side column of `Columns`:** what is below moves down or up smoothly, instead of jumping.
- **`Calendar` and the date pickers:** every month has six weeks, so the arrows and the days stay where they are.
- **`Pagination`:** always as many places in the row, so previous and next stay under the pointer.
- **`AppShell`:** the destinations keep their place on a page without a `primaryAction`.
- **`Form`:** when it goes to a field at fault, the field's label is in view too. In Safari the whole field could end up under the top bar.

## 0.43.0 (2026-12-25)

The message box and the question card move like the rest. An app changes nothing.

### Added
- **`Question`:** folds smoothly to its answer, and makes room for one's own words.
- **`MessageBar`:** grows and shrinks smoothly for files, `Answers` and a recording, while the field stays where it is. The button that leads to the newest message or the next question comes up instead of being there at once.

### Changed
- **A `Question` that goes to the field** does so with the same spring as sheets, a little quicker than before.

### Fixed
- **A `Question` against the `MessageBar`** stays against it when the box changes its height several times. It could end a few pixels away.

## 0.42.1 (2026-12-25)

An app changes nothing.

### Fixed
- **`MessageBar` under a `Question` with one long option:** on a narrow phone the text field was only 14px wide beside the button. It now keeps 44px, and the words of the button wrap.

### Changed
- **`MessageBar`:** its text field is now our own `Textarea`, so a fix in one is a fix in both.

## 0.42.0 (2026-12-25)

Smooth movement, everywhere and in both styles. No code has to change. All of it is described in [docs/motion.md](docs/motion.md).

### Added
- **Menus, popovers and dialogs** grow out of what opened them and go back into it, also when the app opens the dialog itself from a press.
- **`Tabs`, `ToggleGroup`:** the mark slides to the new choice.
- **`List`, `Board`, `FileUpload`:** rows go to their new places when one comes, goes or moves.
- **`SplitView`:** with one pane at a time, the detail comes in from the right over the list, and Back takes it out the same way.
- **`Dialog`, `AlertDialog`, `Sheet`:** they go smoothly to a new height when parts of their content come or go.
- **`Button`:** gives way a little under a press.

### Changed
- **Everything that moves** follows a spring, and can be turned round on the way.
- **Less motion** (a setting of the device): what opens and closes now fades in its place. It used to be there or gone at once.
- **`tokens.json`:** `duration-base` and `duration-slow` are gone. `motion` has springs instead.

### Fixed
- **`Sheet`** lagged behind the finger that pulled it. Now it stays under it, and leaves at the speed the finger gave it.

## 0.41.0 (2026-12-25)

A question scrolls to the message box and becomes one box with it. An app that has `Answers` in the bar changes nothing. One that has a `Question` with `onAnswer` over a `MessageBar` gets the new form by itself: see the first point.

### Changed
- **`Question` in a `Page` with a `MessageBar`:** its options are rows, and where it meets the field the two are one box. The field is the last row ("Something else…"), and the button at its end sends the answer: "Continue", or the name of the only option. What is written there goes to the question's `onAnswer` as `text`. With `hideOwnWords` it goes to the bar's `onSend`, as before.
- **`Page` with a `MessageBar`:** its column, and the box, are 704px wide at most (896px before).
- **`Question`:** put it straight in the Page, after the `Message` it belongs to. In a Message with `actions` it can't lie against the field at the end of the conversation.

### Added
- **`MessageBar`:** when no open question is in sight, a button leads to the next one: "Go to the question", "3 questions wait".
- Strings: `somethingElse`, `yourAnswer`, `sendChoice`, `answerTo`, `questionsWait`.
- `npm run test:joining`.

## 0.40.0 (2026-12-25)

The parts are built on each other. Nothing looks different and no code has to change.

### Changed
- **`DatePicker`, `DateRangePicker`** open in our own `Popover`, **`CommandDialog`** in our `Dialog`, **`FileDiff`** folds with our `Collapsible`, and **`Pagination`** is made of `Button`s. Each had its own version of these. What is fixed in one is now fixed in the other.

### Added
- **`PopoverContent`, `size="content"`:** as wide as what is in it, without space around it, for a `Calendar` or something else that brings its own.
- **`DialogContent`, `placement="top"`:** near the top of the screen at every size, for a search or something else that one types in and that grows downwards.

### For those who work on the library
- `src/components` has a folder for each layer: `base`, `composed` and `frame`. `npm run check` fails when a part uses a higher layer or when parts use each other in a circle.

## 0.39.1 (2026-12-25)

A quality pass over every place that takes other parts or free text: what stands in it is on its line, inside its place and clear of its neighbours, on touch screens and with a mouse, from 320px up. No code has to change.

### Fixed
- **Quiet buttons at an edge:** the words or the sign of a ghost button, a ⋮ and a close button now end where the text around them ends, and no longer some 10 to 20px before it. In the header of a `Page`, `Section` and `Card`, in `Toolbar`, `Alert`, `Dialog`, `Sheet`, `Entry`, `ListItem`, `Message` and `Board`.
- **Buttons beside text:** they stand in the middle of the line they belong to, and no longer make it higher. A card with a button in its header has no gap above it any more on a phone.
- **`Table`, `DataTable`:** a tag, an avatar, a button or a menu stands on the same line as the other words of its row; in a row with text on several lines, on the first. Rows with a checkbox are as high as rows without one. In a narrow table, the checkbox keeps clear of the edge of a selected row.
- **Long words and long labels** wrap inside their place in `AccordionTrigger`, `Breadcrumb`, `Board`, `Menu` items, `SideNav`, `Steps`, `ScrollArea`, `Switch`, `Footer`, `FileUpload`, `Progress`, `Fieldset` and `Message`, and no longer run over what is beside them or out of the page.
- **More actions than fit** go to a line below in `ListItem`, `Entry`, `Activity`, `FileDiff` and the `ActionBar`. In `AppShell` they can be scrolled to; they were cut at both ends.
- **`ActionBar`, `DialogFooter`:** only buttons fill the width on a phone. A checkbox, a status or words keep their size.
- **`InputGroup`:** buttons stand inside the line of the field, whatever size they ask for.
- **`MessageBar`:** what an app puts before, after or above the box is in the middle of it, with the same room on each side.
- **Text without an element of its own** in `actions` keeps its distance from the buttons beside it and from the end of the ground.
- **Touch screens:** the steps of a `NumberField`, a `Switch` without a label, an arrow `Link` and the links of a `Breadcrumb` can be pressed on 44px or more.
- **`Link`, `variant="arrow"`:** the arrow stays with the last word when the link takes two lines.

### Added
- `npm run test:slots`: about 2,100 combinations of places and contents. It finds more than 300 faults in 0.38.2 and none in this version.

## 0.39.0 (2026-12-25)

A question and the message box are one box. No code has to change.

### Changed
- **`MessageBar` with `Answers`:** one box along the bottom, with the question, its answers and, last, the field for one's own words. The question is shown on phones too, also with a single answer. Where they fit, the question and its answers share a line.
- **`Answers`** are off while there is a message or someone speaks, and for a second after a message is sent. They were taken away before.
- **`Page` with a `MessageBar`:** its content is one column, as wide as the box (896px at most).
- **`AppShell`, app look:** the top bar is 64px high instead of 56px, so its actions keep clear of the top of the screen.

### Fixed
- **`MessageBar`, app look:** the page fades out behind the box. Text showed in the gap under it.
- **`MessageBar`, app look:** 8px between the microphone and Send or Stop. They touched.

## 0.38.2 (2026-12-25)

The stylesheet survives an app's own minifier. No code has to change, and a workaround such as `build.cssMinify: false` in Vite can go.

### Fixed
- **`AppShell`:** in an app built with Vite's defaults (esbuild 0.25.12), the bottom bar of a phone was 9px high instead of 64px. The minifier drops the outer brackets of `not all and ((…) or (…))`, and the browser then skips the rule. The condition `bottom-nav` is now written without `not`.
- **`AppShell`:** in an app that uses lightningcss, nothing covered the content that scrolls under the top bar. That minifier writes the scroll timeline into the short form of `animation`, which browsers don't take.

### Added
- `npm run test:minified`: the built stylesheet goes through esbuild and lightningcss, and the browser must still read every condition and every declaration.

## 0.38.1 (2026-12-25)

The top bar and the message bar on phones. No code has to change.

### Changed
- **`MessageBar`, `Answers`:** on a phone, one answer (or one Button) in `actionsAbove` stands on the line of the box and no longer above it. Send comes when there is something to send, and the answer goes until the message is sent or cleared. Two or more answers stand above the box as before.
- **`MessageBar`:** a label that is too long for its box fades at the end of the line. It no longer makes the empty box two lines high.

### Fixed
- **`AppShell`:** on touch screens a filled Button in `actions` covered the whole end of the ground behind it. It now stands inside it with the same room on every side, as with a mouse. What can be pressed is still 48px high.
- **`AppShell`:** words beside the buttons in `actions` end in an ellipsis where there is no room. They no longer make the page wider than a phone.
- **`AppShell`:** a ToggleGroup alone in `actions` had a second ground around its own.

## 0.38.0 (2026-12-25)

A level above high, for organisations that have one. Nothing that exists looks different.

### Added
- **`Status`, `StatusDot`, `Chart`, `Matrix`:** the level `critical`. It is black, white in the dark theme, and its mark is a diamond.
- Strings for the provider: `status.critical` ("Critical risk") and `rating.critical` ("Critical").

### To check in your app
- `StatusLevel` and `MatrixLevel` have one more value. TypeScript asks for it where an app has a `Record<StatusLevel, …>`.
- A chart that adds critical to high can now have a series for each: `{ key: "critical", label: "Critical", level: "critical" }`.

## 0.37.3 (2026-12-25)

### Fixed
- **`MessageBar`, `ActionBar`:** what is in the bar has the same room above as below. The line at the top of the bar had made it one pixel more above.

## 0.37.2 (2026-12-25)

A review of the whole code base. No code has to change, and nothing looks different.

### Fixed
- **`Markdown`:** a Mermaid text made to be slow (thousands of spaces or empty lines in the wrong place) could freeze the page. Such a text is now read at once, as any other.
- **`Markdown`:** a graph where a few lines join very many boxes to each other is shown as its text, as other graphs that are too large are, and no longer uses up the memory first.
- **`Dictation`:** a recording of an hour or more shows its hours: 1:02:05.
- **`DataTable`:** searching a long table does less work for each row.

### Added
- The type `WorkState`, for the `state` of Activity and of a node in a NodeGraph. `TimelineState` is the same and stays.

## 0.37.1 (2026-12-25)

### Changed
- **`MessageBar`:** has a widest size (896px) and stands in the middle of a wider page. What is in `actionsAbove` stands on the same line as the box where both have room, and above it where they don't. No code has to change.
- **`MessageBar`:** a button in `actionsAbove` is as far from the side as from the top, as Send is at the other end. One line of text stands in the middle of the bar, which is 4px lower with a mouse in the app look.

## 0.37.0 (2026-12-24)

One place to write under a conversation: the answers to an open question stand above the message box.

### Added
- **`Answers`:** the options of an open Question as buttons, for `actionsAbove` of a MessageBar. Put away while there is a message in the box.
- **`MessageBar`:** `actionsAbove`, a line above the box, and `opensAtTop`, for a page that one question fills.
- **`Question`:** `hideOwnWords`, where a MessageBar takes them.
- A string for the provider: `clearToAnswer`.

### Fixed
- **`MessageBar`:** what gets the focus by keyboard is scrolled clear of the bar at every height of it, also with files or several lines in it.

## 0.36.0 (2026-12-24)

### Added
- **`NodeGraph`:** boxes joined by lines, for a process, a dependency or where data comes from. The app gives boxes and links; the graph finds their places and fits itself to the width it has.
- **`Markdown`:** draws a Mermaid flowchart as a `NodeGraph`. Until now its text was shown as code. Other Mermaid drawings still are.
- Strings for the provider: `linkedTo`, `graphOf`, `graphComing`.
- A new dependency, `@dagrejs/dagre` 3.1.5, which works out the places. About 17 kB compressed.

## 0.35.0 (2026-12-24)

### Added
- **`Sparkline`:** the course of one figure as a small line, for a key figure, a table cell or a list row.
- **`Stat`:** takes content, drawn along the foot of the tile: a `Sparkline` or a `Meter`. A small `Chart` under a Stat can go.

## 0.34.1 (2026-12-24)

### Fixed
- **`Chart`:** with two or more stacked bar charts on one page, bars of the later ones disappeared or were cut off. Found by the Watchtower app. Nothing changes in how the component is used.

## 0.34.0 (2026-12-24)

Conversations with an agent: its answers, its steps, its questions. Built up in layers from general parts: [docs/conversations.md](docs/conversations.md).

### Added
- **`Message`:** one turn in a conversation between two. One's own words stand in a box at the end side; the answer has the whole width.
- **`Markdown`:** text from a model, drawn with the library's own parts, also while it is being written. HTML is shown as text, pictures are not fetched, and links lead only to the web, mail, a phone number or into the app.
- **`Question`:** work that waits for a person: a list of options, to approve, to choose or to go on with, or an answer in their own words. It folds to one line once it is answered.
- **`Code`, `CodeBlock`, `CopyButton`, `Attachment`, `Writing`.**
- **`Activity`:** `state`, `seconds` and `icon`, for work that is over, and its steps as children, which the line opens and closes.
- **`TimelineItem`:** `details`, folded behind the title, and the states `asking` and `stopped`.
- **`MessageBar`:** `attachments`, `onStop`, and a button that leads back to the newest message.
- **`ListItem`:** `whole`, for a row whose text must not be shortened. **`CollapsibleTrigger`:** `variant="row"`. **`Separator`:** `label`.
- Strings for the provider: `ownWords`, `answer`, `suggested`, `written`, `copy`, `copied`, `copyFailed`, `copyNamed`, `stop`, `toNewest`, `state.asking`, `state.stopped`.
- A new dependency, `marked` 18.4.4, which reads the Markdown. It has none of its own.

### Changed
- `TimelineItem`: a step that is done shows its `icon`, if it has one, instead of the tick.
- `FileUpload` shows its files with `Attachment`. It looks the same.

## 0.33.0 (2026-12-24)

Shows work that is going on, such as an agent that reads, searches or writes. Nothing changes for an app that does not use the new props, apart from the spinner under reduced motion.

### Added
- **`Activity`:** what is being done now, in what detail, for how long, and a way to stop it.
- **`TimelineItem`:** `state` (`waiting`, `running`, `done`, `failed`), to follow a job through its steps.
- **`Status` and `StatusDot`:** `busy`, a ring that spreads from the dot of what is running.
- **`Entry`:** `busy`, three dots after an answer that is still being written.
- Strings for the provider: `writing`, `state`.
- The demo app "Engagements" has an agent at work, and an assistant that answers.

### Changed
- `Spinner`, also in a `Button`: with reduced motion it fades in and out. It stood still, which looked as if the work had stopped.

### Fixed
- `MessageBar`: someone who scrolls up at the moment a message comes in is no longer pulled back to the end.

## 0.32.0 (2026-12-23)

Speaking instead of typing. Nothing changes in an app that doesn't use it.

### Added
- **`Dictation`:** a microphone in the box one writes in. It shows that it listens, turns speech into text through the app, and adds the text at the cursor. It replaces and sends nothing.
- **`Textarea`:** `actions`, a line under the text inside the box.
- **`MessageBar`:** `actionsAfter`, between the box and the send button.
- Strings for the provider: `dictation`.

## 0.31.0 (2026-12-23)

The glass style is now the app style, and it is what an app gets without asking. New parts for apps, and a guide to how our apps behave: [docs/apps.md](docs/apps.md). The public look is unchanged, apart from one contrast fix in `FileDiff`.

### Changed (breaking for public pages)
- **The app look is the default.** A public page now asks for the look of the style guide: `<html data-adv-style="public">`. An app that set `data-adv-style="glass"` sees no difference and can take the attribute away. An app that set nothing gets the app look when it upgrades.

### Added
- **`Board`:** work in stages, with cards that move by dragging or from their menu.
- **`Steps`:** where one is in a task of several pages.
- **`Timeline`:** what happened to one thing over time.
- **`FileUpload`:** adds files by choosing or dropping them and shows how far each has come.
- **`DataTable` and `Table`:** `getRowHref` makes the title of a row a link to its page. `stacked` says what a column is on a phone, for rows as short as in a `List`.
- **`AppShell`:** `titleMenu`, a menu under the app's name to change the client or the workspace.
- **`Page`:** `position="center"`, for sign-in and other pages with one short thing.
- **Closer rows** for people with a mouse: `data-adv-density="compact"` on `<html>`, in both looks.
- Strings for the provider: `moveTo`, `movedTo`.
- A demo app, "Engagements", that shows all of it.

### Fixed in the app style
- `Fieldset`: its fields stand as far apart as in a `Section`.
- `DataTable` on a phone: a row's menu is level with its checkbox.

### Fixed in both looks
- `FileDiff`: the line numbers of changed lines are in full ink. In the public look, light theme, they were 3.9:1 and 4.1:1 on the tint.

### For who reads the tokens
- In `tokens.json` the style `glass` is now `app`, `style.base` names the public one, and `density.compact` is new.

## 0.30.0 (2026-12-23)

New colours for the glass style, and a refinement pass over every screen. The brand style is unchanged, and so are all props. See [docs/styles.md](docs/styles.md) and the last section of [docs/decisions.md](docs/decisions.md).

### Changed in the glass style
- **One blue accent in place of light green:** the current page, selected rows, accent figures, the main button, switches, ticks, progress, sliders, counts and the focus ring. The light behind the page is blue too.
- **Status colours** are tuned to the glass: amber instead of bright yellow, a softer red, green and blue. Added and removed lines in a `FileDiff` match them.
- **`Table` (report)** is a plain panel with a quiet header.
- **`Chart`:** bars have round ends, and the line between them has the colour of the panel instead of black.
- **`Command`:** no square ring inside the round window.
- **`AppShell`:** the side column and the rail have no ground of their own, so no edge under the top bar. The count on a destination stands beside its icon.

### For who reads the tokens
- New: `accent`, `accent-hover`, `accent-ink`, `chosen`, `chosen-ink`, `table-head`, `table-row`, `table-band`, `table-key`, `table-key-head`, `chart-gap`, `shape-swatch`, `shape-column`, `search-ring`, `count-side`.

## 0.29.0 (2026-12-23)

A review of the glass style: boxes that did not line up, and glass that got in the way of reading. The brand style is unchanged, and so are all props. See the last section of [docs/decisions.md](docs/decisions.md).

### Fixed in the glass style
- `Grid`: rows of tiles line up, whichever `gap` they have.
- `ActionBar` with one button: the button floats by itself, without a box around it.
- `ListItem`: the selected row no longer stands between lines wider than itself.
- `Table` (report), `Hero` and `InfoPanel` have the round corners of other surfaces.
- `Select` and `Combobox`: the open list is as wide as its field, with the text in the same place.
- `toast`: one line of text no longer makes a tall box on a phone.
- Menus, dialogs, sheets and search: shapes behind them no longer show through the text, and they are not grey in the light theme.
- `AppShell`: the current page has the same green mark in the bottom bar, the rail and the side column. On a phone held sideways its label no longer touches the edge of the mark.

### For who reads the tokens
- New: `grid-gap-small`, `grid-gap-medium`, `option-pad`, `table-shape`, `table-shape-stacked`, `toast-space`, `toast-align`, `toast-dot`, `bar-pad-single`, `row-line-selected`.

## 0.28.0 (2026-12-23)

`RiskMap` becomes `Matrix`, which counts anything by any two properties. See the last section of [docs/decisions.md](docs/decisions.md).

### Added
- **`Matrix`,** counts by row and column, both given by the app. A square can be coloured by a rating or by its count, and pressed to filter a list beside it. A risk map is one example in [its guide](docs/components/Matrix.md).
- Strings for the provider: `notInMatrix`.
- The Reports page of the workspace demo shows two more uses.

### Removed (breaking)
- **`RiskMap`.** Use `Matrix` with likelihood as `rows` and impact as `columns`; the guide has the code. The pressed square is `{ row, column }` instead of `{ likelihood, impact }`.
- Strings `riskMap`, `likelihood`, `impact`, `riskCount` and `notRated`.

## 0.27.0 (2026-12-23)

The glass style after a comparison with today's largest apps. The brand style is unchanged, and so are all props. See [docs/styles.md](docs/styles.md) and the last section of [docs/decisions.md](docs/decisions.md).

### Changed in the glass style
- **No band at the top.** The logo and title stand on the page, the actions float in one capsule, and content blurs and fades out as it scrolls under them. The Back button of a `SplitView` floats too, in place of a second band.
- **`MessageBar` is one capsule.** The box inside it lost its own outline, and the focus ring goes around the whole bar.
- **Clearer bars.** More of the page shows through the bottom bar, with light on its edge from the upper left. All its labels are full ink.
- **The side column and the rail are part of the window,** against its edge with one thin line, not a floating box.
- `ActionBar` and `MessageBar` are as wide as the content above them and stand clear of the home indicator.
- Windows contrast themes get solid surfaces in the glass style.

### For who reads the tokens
- New: `top`, `top-line`, `top-cover`, `frame`, `frame-line`, `place-ink`, `write`, `write-line`, `write-line-on`, `bar-reach`, `bar-pad`, `write-gap`, `write-side`, `write-ring`, `group-end`, `frame-layer`, `back-side`, `back-layer`. Gone: `bar-group`, `frame-inset`, `shadow-frame`.

## 0.26.0 (2026-12-23)

A risk map, asked for by a team that builds with the library. Nothing else changes. See the last section of [docs/decisions.md](docs/decisions.md).

### Added
- **`RiskMap`,** risks counted by likelihood and impact in a map of 5 by 5 squares, coloured by the organisation's own rating rule. A square can be pressed to filter a list beside it. It works in both styles.
- Strings for the provider: `riskMap`, `likelihood`, `impact`, `rating`, `riskCount`, `notRated`.
- A "Risk map" page in the workspace demo.

## 0.25.0 (2026-12-23)

A second style for internal tools, and a component for code changes. The brand style is unchanged. See [docs/styles.md](docs/styles.md) and the last section of [docs/decisions.md](docs/decisions.md).

### Added
- **The glass style.** `<html data-adv-style="glass">` gives the same components a modern look for internal tools, with SwiftUI as the reference: bars and menus of frosted glass set in from the edges, calm rounded groups, Roboto throughout, less space. No prop or import changes. Light and dark both work.
- **`FileDiff`,** the code changes in one file from its unified diff text: name, lines added and removed, a header that folds, and the words that changed within a line. It works in both styles.
- Strings for the provider: `lineBefore`, `lineAfter`, `change`, `code`, `added`, `removed`, `linesAdded`, `linesRemoved`, `fileNew`, `fileDeleted`, `fileRenamed`, `fileBinary`, `fileUnchanged`, `fileCutOff`, `showAllLines`.
- A demo app in the glass style ("Tasks") and a style switch in the device lab.
- `npm run test:styles`.

## 0.24.1 (2026-12-22)

Fixes the 9 findings of the last check of 0.24.0. No prop changes. See the last section of [docs/decisions.md](docs/decisions.md).

### Fixed
- **`DataTable` with columns written in the component.** Every render of the app mounted the cells afresh: an open row menu or dialog closed, and a field in a cell lost the focus after one letter.
- **A conversation keeps its place when the screen folds, opens or turns.** In a `SplitView` it went back to its first message and stopped following new ones.
- **Toasts no longer cover a `MessageBar`** or an `ActionBar` at the foot of the screen. They sit above it.
- **The focus stays in the table or list when a row goes** some time after the dialog that deleted it closed.
- Dates (2026 / 10 / 28) no longer break over two lines in an `Entry`, or in the descriptions of cards, lists, sections, dialogs, sheets, popovers and `Empty`.
- `Skeleton` can be seen in high contrast.
- A printed conversation starts on the first page instead of leaving it nearly empty.
- The guides of `AppShell` (a section has a `label`) and `DataTable` (`onPageChange` when rows go), and the preview of `Command`.

### Changed
- **Your own message comes into view when you send it,** also when you had scrolled up. Messages from others still don't move someone who reads further up.

## 0.24.0 (2026-12-22)

The four pieces that were missing when whole screens were built. See the last section of [docs/decisions.md](docs/decisions.md).

### Added
- **`DataTable` has `loading`.** Without rows it shows grey placeholders the size of the rows to come. With rows from before, those stay, faded, under a moving line. `TableBody` has the same `faded`.
- **`MessageBar`,** the box to write in under a conversation, last in a `Page`. It stays at the foot at every size, grows with the text, opens the conversation at its newest message, and keeps the text when sending fails.
- **`AlertDialogAction` can wait.** Return a promise from `onClick`: the dialog stays open, busy, until it is done. If it fails, it stays and says so (`errorText`).
- **`id` and `data-` attributes on every part that draws something.** 35 parts took none, among them `List`, `DataTable`, `Chart`, `Facts`, `AppShell`, `DatePicker` and `DialogFooter`.
- Two strings for the provider: `send` and `failed`.

### Changed
- An `onClick` of `AlertDialogAction` that already returned a promise (an `async` function) closed the dialog at once. It now closes when the promise is done.

## 0.23.1 (2026-12-22)

### Fixed
- **The scrollbar in the dark theme.** The page's own scrollbar lay on a white strip when the page was in a frame, and on dark grey instead of black in a window. It now lies on the page's ground.
- The bar itself is a darker grey in the dark theme, in the new `scrollbar` token, so it no longer stands out more than in the light one. Light is unchanged.

## 0.23.0 (2026-12-22)

Fixes the 13 findings of the third check of visuals and resizing. No prop changes. See the last section of [docs/decisions.md](docs/decisions.md).

### Added
- **Printing.** Paper gets the light theme from every device, without navigation, floating actions or `ActionBar`; the panes of a `SplitView` are printed whole, rows and charts are not cut between pages, and ratings and legends keep their colours.
- **Larger text.** The text size a reader sets in Chrome or Edge now makes text and icons larger. It had no effect before.

### Changed
- On short screens the top bar also scrolls away when the navigation is at the bottom, `ActionBar` stays at the end of the page and the primary action no longer floats. A page zoomed in to 400% has 192 of its 256px for content, where it had about 70.
- Labels in a `ButtonGroup` that is wider than its place go on a second line instead of being shortened.
- `Footer` has a hairline above it, which shows on a dark page.

### Fixed
- With a phone held sideways, its camera covered the rail, menus, the website header and the edge of the hero. On an installed app the status bar covered the top bar. Everything to read or press now keeps clear of both.
- Text-only zoom cut every icon down to a corner.
- The legend of a `Chart` lost its colours in high contrast.
- "More" was cut off in the rail on screens lower than about 350px.
- Dates broke over two lines in `Text`, `Alert` and the description of a `Page`.
- The detail of a `SplitView` in a `Page` ended to the right of the page's content.
- The filters of a `Toolbar` stopped short of its edge when the actions were on a line of their own.
- A long word in a `Hero` title broke without a hyphen at 320px.

## 0.22.0 (2026-12-22)

Fixes the 10 findings of the third interaction test. See the last section of [docs/decisions.md](docs/decisions.md).

### Fixed
- **`DatePicker` and `DateRangePicker` are disabled with the `Field` around them.** They looked enabled there, opened and took a new date.
- Escape in a toast closes the toast only, not the dialog under it as well. Closing a toast with Escape or the mouse gives the focus back.
- In Safari's engine, a field reached with Tab could be hidden under the bars of `AppShell`.
- Enter in a `Combobox` on text that matches nothing no longer submits the form with the old value. The box goes back to its value, and the next Enter submits.
- A `Form` that is reset keeps the focus on the control that had it. Before, only a reset button got it back.
- On short screens the top bar of `AppShell` scrolls away again after something in it was pressed.
- `Menubar` in Safari's engine: with a menu opened by mouse, the left arrow opens the previous menu. The right arrow already worked.
- A `loading` Button does not open a menu.
- `DataTable` stays on the page it shows when rows come back. It jumped to a later page it had been on before, and it now reports the page with `onPageChange`.

## 0.21.0 (2026-12-22)

Fixes the 13 findings of the third architecture review. See the last section of [docs/decisions.md](docs/decisions.md).

### Fixed
- **`Calendar` fits its place.** Its days were sized from the window, so on touch tablets it ran out of a side column and over the content beside it.
- **`Table` takes rows typed with an `interface`,** and TypeScript reports a column `key` that is no field of the row and has no `render`. This can show mistakes that compiled before.
- **Types work with `moduleResolution: "nodenext"`.** Every import failed there.
- `Fieldset` spaces Fields 20px apart instead of 8px. Checkboxes and radios stay as close as they were.
- `ListItem` without a link keeps its date and status clear of its `actions`.
- The focus ring of underlined `Tabs` is whole.
- `TabsContent` and `Columns` inside a Section, a dialog or an accordion use the spacing of that box, not of a page.
- `NavBar` unfolds again when its actions get shorter.
- A line or block `Skeleton` without a `width` takes the full line in a row; it was 0px wide.
- `Progress` and `Meter` write numbers in the provider's `locale`, as Slider and NumberField do.
- The "No results." of a `DataTable` is centred on phones.
- Two links to the same address in `NavBar`, `SideNav` and `Footer`, or equal labels in `Facts`, no longer give a React warning.

## 0.20.0 (2026-12-22)

One name for one thing, and guides that list everything. **Several props have new names**; there are no aliases, and TypeScript points at every place to change. The look is the same. See the last section of [docs/decisions.md](docs/decisions.md).

### Changed (breaking)

| Part | Before | Now |
| --- | --- | --- |
| `Pagination` | `onChange` | `onPageChange` |
| `Table` | `rows`, `rowKey`, `selectedKeys` | `data`, `getRowId`, `selectedIds` |
| `Table` | `onSortChange(key)` | `onSortChange(sort)`: the next `{ key, direction }`, or `null` for none, as in `DataTable` |
| `Alert` | `action={{ label, onClick }}` | `actions={<Button variant="secondary" size="sm" …>}`, so it can be a link |
| `Empty` | `action` | `actions` |
| `Card` | `excerpt`, `headingLevel={2}`, `variant="accent"` | `description`, `titleAs="h2"`, `accent` |
| `Section` | `headingLevel={3}` | `titleAs="h3"` |
| `Stat` | `note` | `description` |
| `Chart` series | `status` | `level`, as on `Status` |
| `SideNav` and `AppShell` sections | `title` | `label` |
| `Command` items | `onSelect` | `onClick` |
| Types | `Column`, `DataTableSort` | `TableColumn`, `TableSort` |

In plain JavaScript nothing warns about an old name, so search for them.

### Added
- **Every guide ends with its parts and props**, generated from the source with `npm run reference`. `npm run check` fails when a part or prop is missing, out of date or has no comment. 49 parts and 39 props were in no guide before.
- Guide for `ScrollArea` and `Separator`.
- [Names](docs/composition.md#names): what each prop name means across the library.

## 0.19.0 (2026-12-22)

Fixes the 23 findings of the second check of visuals and resizing. See the last section of [docs/decisions.md](docs/decisions.md).

### Changed
- **`Chart` follows the guide's charts (page 10).** One colour family per chart, with the new `tone` prop (`"blue"` by default, or `"green"`); semibold axis labels. **`type="donut"` is now `type="pie"`**: a solid pie with each share written on it.
- `Hero` shows more of the photograph on phones, above the panel (page 25).
- `Facts` is as wide as its place.
- `Button` puts a label that is wider than its place on a second line, instead of cutting off both ends.
- Four `Stat`s in a `Grid` stand four across or two by two, never three and one.

### Fixed
- Charts cut the first digits off amounts from about 100,000, lost their bars on phones, and drew long names over each other.
- Turning a phone sideways in an `AppShell` jumped to the top of the page.
- `DataTable` broke ids, dates, amounts and ratings over two lines, gave a row's menu an empty line on phones, and did not show that there were more columns to the side.
- `Stat` broke numbers and words in the middle.
- Very long words ran out of titles, `Facts`, `InfoPanel`, `Tile` and `Alert`.
- Long destinations were cut at both ends in the rail, and a count covered its icon.
- A `ToggleGroup` or segmented `Tabs` wider than the phone made the whole page scroll sideways.
- A `Status` in the page actions sat above the buttons beside it on touch screens; ticked menu items started left of the others; a small `AvatarGroup` hid the second initial; dates broke over two lines; an open `Combobox` lost its field when the phone was turned.

## 0.18.0 (2026-12-22)

Adds the two layout options the second architecture review found missing. See the last section of [docs/decisions.md](docs/decisions.md).

### Added
- `Columns` takes `sidePosition="start"` with `sideLabel` and `sideNote`: a 240px side column that comes first, for filters or the contents of an article. When narrow it folds to one line and unfolds in place.
- **`Entry`**: a person beside what they wrote, for comments, notes and logs.

## 0.17.0 (2026-12-22)

Fixes the 12 findings of the second interaction test. See the last section of [docs/decisions.md](docs/decisions.md).

### Changed
- **`NumberField` and `Slider` use the provider's `locale`.** Without a provider that is `en-GB`; before, it was the browser's own language. Apps in other languages should set `strings.locale`.
- Pressing the chosen day again in a `DatePicker` keeps the date. Only Clear empties it.
- `Popover` and the folded `NavBar` close one layer per press, as `Dialog` and `Sheet` do.
- `DataTable` leaves rows that are gone from `data` out of its selection, its count and `selectionActions`.

### Fixed
- A `Form` in a dialog written inside another `Form` also submitted and reset the outer one.
- Server `errors` on a field in a closed tab or section stayed hidden, and a `RadioGroup` there got no focus.
- `NumberField` could submit a number other than the one on screen when Enter was pressed.
- Long names ran out of `Page`, `Section`, `Alert`, `ListItem`, `Tile`, `Empty`, `Tag` and `ComboboxChips`.
- `NavigationMenu` panels ran below a short screen. They scroll.
- Keyboard focus was lost when an `Alert` was dismissed, a toast's action was taken or a row was deleted from its own menu.
- Demo: a notification closes its popover, saving a risk no longer pulls the person back after they left, changing the inbox tab clears the open message, and risk levels sort by severity.

## 0.16.0 (2026-12-22)

Fixes the composition defects of the second architecture review. See the last section of [docs/decisions.md](docs/decisions.md).

### Changed
- **Small parts keep their own width** in a `Page`, `Stack` or `Section`: `Button`, `Link` (arrow), `Tag`, `Status`, `Toggle`, `Spinner`, `Kbd`, `InputOTP`, `CollapsibleTrigger` and the choice controls. For a full-width button on phones, use `ActionBar` or `DialogFooter`.
- **List rows line up with the title everywhere** but straight in `AppShell` and in the list pane of a `SplitView`, where they reach the edges. The last row has no line under it.
- **`TabsContent`, `AccordionContent` and `DialogBody` space their blocks.** A `Stack` around them still works. `Columns` and `TabsContent` have the same rhythm as `Page`, also from 1200px.
- `DataTable` puts its search box in a `Toolbar`, where it can be 360px wide instead of 320px.
- `PopoverTitle` has the same title style as `Dialog` and `Sheet`.

### Added
- `DataTable` takes `filters`, `actions` and `selectionActions`.
- `Page` takes `breadcrumb`.
- `Toolbar` accepts its filters in a fragment.

### Fixed
- `Section`, `Toolbar`, `Tile`, `Columns`, `SplitView`, `Grid` and `Progress` shrank to nothing in a `Stack` row.
- Rows of a `SplitView` in a `Section` ran over the edges of their pane.
- A custom `AppShell` header that appeared after the first render was not measured, and a row of tabs that grew later had no fade.
- A checkbox without a label, as in the rows of a `DataTable`, was a target of 18px wide on touch screens. It is 44px.
- A stacked data table showed its header row when there was nothing in it to press.
- The guides of Hero, NavBar, Footer, NavigationMenu, Tag, Toggle and Sheet had statements that were wrong.

## 0.15.0 (2026-12-22)

Polishes the look within the visual identity guide. Fonts, brand colours, shapes, buttons, form controls and navigation are unchanged. See the last section of [docs/decisions.md](docs/decisions.md).

### Changed
- **Lines.** A black line opens a block: under an open `Section` title, on the top edge of an outlined `Section`, on top of `Accordion` and along the axis of a `Chart`. The lines between rows (`hairline`) are the guide's 30% grey.
- **Type.** Information labels are black with 0 tracking. `Page` titles are larger, as are `headline-sm` and `eyebrow`; the line height of `headline-xs` is tighter.
- **Selected rows** in `List` and `DataTable` have the half-strength green and a black bar. The full green is left for the current page and the key figure.
- **Report table.** Rows alternate the two greens, as in the guide. Values of up to 16 characters no longer break over two lines. Stacked rows have room at the sides.
- `Alert` is an outlined box with an icon and a bar in the status colour, and puts its action beside the text.
- Icons in `Tile`, `ListItem` and `Empty` have no frame.
- `Hero` and `InfoPanel`: a larger headline and more room that grow with the place they are in.
- List row titles take two lines before they are shortened. Rows straight in a `Page` line up with its title.
- `tile-sm` is 148px, so four key figures fit across an upright tablet.

### Added
- `Facts`: label and value in ruled rows.
- `Chart` series take `status`, for ratings in the colours of the status palette.
- `Heading` takes `ruled`; `Page` takes `spacing="reading"`; `InfoPanel` `meta` takes several lines; `Stack` takes `gap="none"`.

## 0.14.0 (2026-12-22)

Fixes the 15 findings of the interaction test of 0.11.0. See the last section of [docs/decisions.md](docs/decisions.md).

### Changed
- **Escape no longer clears a `Combobox`.** It closes the list; with the list closed it goes to the dialog or sheet around it.
- **`TabsContent`, `AccordionContent` and `CollapsibleContent` stay mounted while hidden**, so what was typed in them is kept. `keepMounted={false}` brings the old behaviour back for one panel. Fields in a hidden panel are now validated and submitted with their form, and a failed submit opens the panel with the first field at fault.
- **`DataTable` returns to page 1 when the sort changes.** With an app-owned page, `onPageChange(1)` follows `onSortChange`. The selection count is of all rows, not of the rows a search leaves.
- `NavigationMenuLink` closes the panel when it is chosen. `closeOnClick={false}` keeps it open.

### Added
- `SplitView` starts the detail at its top when the detail element's `key` changes.
- `npm run test:interactions`, part of `npm test`.

### Fixed
- One press on the backdrop closed both an open list, menu or calendar and the `Dialog` or `Sheet` around it.
- `DatePicker`, menus, `PopoverContent` and `HoverCardContent` ran off short screens. They now scroll.
- A `Slider` in a side `Sheet` lost a touch drag to the swipe that dismisses the sheet.
- `SplitView` with one pane: the detail opened scrolled past its title, and Back lost the place in the list.
- `DataTable` showed "No results." and no pager when rows were removed while on a later page.
- `Menubar` in Safari's engine: with a menu opened by mouse, the arrow keys moved on but the old menu stayed open.
- `DateRangePicker` accepted a range across disabled days.
- Pressing an icon or a unit in an `InputGroup` took the focus off the input.
- Text in a `NavBar` action was lost when the bar folded into its menu.

## 0.13.0 (2026-12-22)

Adds the layout parts the architecture review found missing. See "Layout parts" in [docs/decisions.md](docs/decisions.md).

### Added
- **`Section`**: a titled part of a page for any content, with a description and actions, outlined or open.
- **`Toolbar`**: search, filters and actions on one line, wrapping in pairs when narrow.
- **`Columns`**: a main column with a 320px side column, which moves below when there is no room.
- `ListItem` takes `actions` (its own buttons, switches and menus, beside the row's target) and `leading` (an Avatar).
- `Page` takes `titleAs="h2"`, for a Page in a pane of a screen that already has its h1.
- `Switch` works without a `label`, for rows that show the text themselves. Give it an `aria-label`.

### Changed
- **`SplitView` follows its own width and fits where it is put**: under a banner, in a tab, in a `Page` or in a scrolling panel. Before, it was always as tall as the window and read the window's width. It shows both panes from 760px of its own width, which is the same as before beside the navigation rail.
- **A `ListItem` without `href` or `onClick` is plain text**, not a button that does nothing. Its title and description are shown in full.

### Fixed
- A row menu in a table's `actions` column sat below the row's text and made the row taller.
- The hidden data table of a `Chart` in a narrow place could make the page scroll sideways.
- On touch screens, a tab with a short label was narrower than a finger needs, and a dismissible `Alert` had a gap between its title and its text.
- The device lab of the demo was blank.

## 0.12.0 (2026-12-22)

Fixes the defects found by the architecture and composability review of 0.11.0. See the last section of [docs/decisions.md](docs/decisions.md).

### Changed
- **Toasts are drawn at the end of `<body>`, above open dialogs**, no longer inside the shell's element. `Toaster` can be placed anywhere in the app and finds the shell itself.
- Popups take the theme pinned around the place they were declared. Before, they always followed the page.

### Added
- Table `actions` columns (`meta: { actions: true }` in DataTable) for row menus and links.
- `Tile`, `ListItem` and `Avatar` accept the props of a trigger. These and `Link`, `Toggle`, `ToggleGroupItem`, `Tag`, `Status`, `Stat`, `Card`, `Icon`, `Checkbox`, `Radio`, `Switch`, `SelectTrigger`, `MenubarTrigger`, `AccordionTrigger`, `CollapsibleTrigger` and the typography parts forward their ref.
- Every built module is marked `"use client"`, so Next.js server components can import the library.

### Fixed
- A `Form` around the body and footer of a `Dialog`, `AlertDialog` or `Sheet` stopped the body from scrolling and pushed the submit button out of reach.
- A table cell with several elements split over the label and value columns when the table stacked.
- Buttons in a popup opened from a `ButtonGroup` took the group's corners and borders, and the group's last button lost its round end while its popover was open.
- With React 18, a popover or menu opened from a `Link`, `Toggle`, `Tag`, `Status`, `Stat` or `Card` appeared in the corner of the screen.
- `CollapsibleTrigger` let the class and style of its `render` element through.

## 0.11.0 (2026-12-22)

### Changed
- **`AppShell` shows the rail on phone screens that are wide for their height**, such as a closed iPhone Duo: 400px or wider, and 3:5 or wider in proportion. Before, everything under 600px had the bottom bar. Ordinary phones and tall foldables keep the bottom bar. See "Side navigation on the iPhone Duo" in [docs/decisions.md](docs/decisions.md).

### Added
- Screen conditions `side-nav` and `bottom-nav` in `tokens.json`, the one place that decides which of the two shows.

## 0.10.0 (2026-12-22)

Fixes the findings of the resizing and visuals evaluation of 0.7.0, makes the dark theme follow the device, and styles every scrollbar. See "Resizing and visuals evaluation of v0.7.0 and the 0.10.0 fixes" in [docs/decisions.md](docs/decisions.md).

### Breaking
- **The theme follows the device.** With `prefers-color-scheme: dark` the library is dark without any attribute. An app that must stay light sets `data-adv-theme="light"` on `<html>`. `data-adv-theme` and the `adv-light` / `adv-dark` classes still pin an element.
- **The `short` layout of AppShell** (rail, unpinned top bar) now needs medium width (600px) as well as a short height.
- **`Avatar`** initials sit on the neutral subtle fill instead of light blue.
- **`NavBar` and `Footer`** centre their content on the shared content width (1280px) and use the page gutters. Before, they kept a fixed 48px inset on wide screens.
- **`SplitView`**: the list pane grows from 360px to 480px (28% of the view); a `Page` in the detail pane is no longer centred.

### Added
- `Text`: a paragraph of running text that stops at 720px.
- Token `pane-width-max` (480px).
- Scrollbar styling for the page and every scrolling library element.
- Behaviour tests for the theme, scrollbars, the drawer on resize, 320px screens and dialog spacing.

### Fixed
- `DatePicker`, `DateRangePicker`, `Calendar` and `InputOTP` overflowed 320px and 323px touch screens. They now narrow to fit.
- A window both narrow and short (for example 320 × 400) scrolled sideways.
- The navigation drawer and the NavBar menu sheet stayed open as a modal after the window grew past the control that opened them.
- `Dialog`: a description touched the footer buttons when there was no body.
- `DataTable` stacked: the "select all" box and each row's box took a line of their own.
- `Toast` covered the floating primary action on phones.
- `Command`: the focus ring was drawn around the bare input instead of the search row.
- `Chart`: whole-number data got half-step axis ticks.
- The device lab's theme switch starts on the device's setting.

## 0.9.0 (2026-12-22)

Fixes the findings of the component usability evaluation of 0.7.0. See "Usability evaluation of v0.7.0 and the 0.9.0 fixes" in [docs/decisions.md](docs/decisions.md).

### Breaking
- **`DateRangePicker` `onValueChange`** is called with a complete range or `undefined`, never with `{ from, to: undefined }`. Each opening picks a fresh range (first press, second press, close).
- **`DatePicker` and `DateRangePicker` are controlled only when `value` is passed.** Leaving `value` out now means the picker keeps the date itself (`defaultValue`), where before it showed nothing.
- **`Form` mounts its content afresh on reset**, so that every control returns to its default. State kept inside components within the form is reset with it.
- **`Pagination` renders nothing for one page or none**, and its end buttons are `aria-disabled` instead of `disabled`.
- **`ToggleGroup` without `multiple`** no longer lets the selected option be pressed off.
- **`Tabs`** show a tab as soon as an arrow key lands on it.
- **`Combobox`** highlights the first match while typing, so Enter picks it.
- **`DataTable`**: numeric columns sort ascending first; row checkboxes are named "Select row: <first column>".
- **`Slider` inside a `Field`** no longer shows its own label; `label` is optional there.
- **`Card`**: with `href`, a press on a tag opens the card.
- **Calendar captions** are month and year lists, limited to 100 years back and 10 ahead unless `startMonth` / `endMonth` are given.
- New strings: `month`, `year`, `previousMonth`, `nextMonth`, `noData`.

### Added
- `DatePicker`, `DateRangePicker`: `name`, `required`, `defaultValue`; they take label, help text, error and invalid state from `Field`, submit their value, and have a Clear button.
- `DataTable`: `getRowLabel`, and `meta.searchText` on a column.
- `Chart` says "No data." when `data` is empty.

### Fixed
- `Field` prints validation messages from native constraints, `validate` and the Form's `errors`. Before, only the `error` prop printed text.
- Days between the two ends of a date range were white on pale grey (and black on near-black in the dark theme). They are ink on the quiet band.
- A Checkbox or Radio inside a `Field` was announced with the Field's label instead of its own.
- A form reset returns Select, Combobox, Checkbox, RadioGroup, Switch, Slider, NumberField, InputOTP and the date pickers to their defaults, not only the text inputs.
- Combobox chips with the same label no longer share a React key.
- A toast closes when its action is taken.
- Touch screens: Toggle, segmented items, sort headers, Breadcrumb links, the Collapsible trigger and Menubar triggers get the 48px hit area; the Slider thumb is 24px on a 48px band.
- A Command outside a dialog no longer says "Esc to close".

## 0.8.0 (2026-12-22)

Fixes the findings of the code review of 0.7.0. See "Code review of v0.7.0 and the 0.8.0 fixes" in [docs/decisions.md](docs/decisions.md).

### Breaking
- **Fonts are self-hosted.** The stylesheet no longer imports from Google Fonts; it loads `./fonts/*.woff2` from the package. Apps that import `@advisense/ui/styles.css` through a bundler need no change. Anything that copies `dist/advisense-ui.css` by hand must copy `dist/fonts` next to it.
- **The package is many modules, not one file.** Import from `@advisense/ui` as before. Deep imports of `dist/index.js` internals no longer work.
- **Shell variables moved off the page root.** `--adv-shell-top`, `--adv-shell-bottom` and `--adv-shell-safe-bottom` are set on the AppShell element; `--adv-shell-left` is gone; the `data-adv-shell-nav`, `data-adv-app-bar`, `data-adv-header` and `data-adv-fab` attributes are gone (the shell is `data-adv-shell`). The library no longer sets `scroll-padding` on the root.
- **Page, Hero and ActionBar follow their slot, not the window.** A Page in a narrow place is now laid out compactly on any screen. A Page renders one more wrapper element. ActionBar outside a Page no longer bleeds 16px.
- **`render` accepts an element only.** The function form is dropped, and class and style on the element are removed.
- **`SideNav` `onNavigate`** receives `(event, item)`. `onClick` on `Tile`, `ListItem` and the AppShell primary action receives the event.
- **`DataTable` `onSelectionChange`** is no longer called on first render.
- **Source files were split.** `Form.tsx`, `Inputs.tsx`, `Structure.tsx`, `Overlays.tsx`, `Layout.tsx` and `Navigation.tsx` became one file per component family. Exports are unchanged.
- **Tokens:** new `layer` and `motion` families and `container-medium`, `container-large`. Raw `z-index` and duration utilities fail `npm run check`.

### Added
- `AdvisenseProvider`: `link` (the app router's link component) and `strings` (translations and wording, with `locale`).
- `DataTable`: controlled `sort`, `search`, `selectedIds`, `page` with their handlers, `defaultSort`, and `rowCount` for server data. `DataTableColumn` and `DataTableSort` types.
- `Footer` `tagline`.
- `npm run lint` (ESLint with the React hooks rules) and `npm run test:behaviour`; both are part of `npm test`.

### Fixed
- `NumberField` uses the shared control frame: invalid and disabled looks, and 16px text on touch screens.
- A custom AppShell `header` of any height places sticky panes correctly (it is measured).
- `NavBar` re-measures when the web fonts arrive.
- A `ref` given to `TabsList` no longer disables its scroll fade.
- `Hero` escapes its image URL.
- The published package no longer contains the demos, the gallery, the test pages and the preview bundle.
