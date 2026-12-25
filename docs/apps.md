# How our apps behave

One way of working for every app we build, so that someone who knows one of them knows the next. These rules are ours (2026-12-23). [Styles](styles.md) says how an app looks, this page says what it does. Where a rule names a component, its guide has the details.

Every rule can be tried in the "Engagements" demo: `npm run demo`, then open `dist/demo/app.html`.

## Start here

- An app stands in one [AppShell](components/AppShell.md): three to five destinations, one main action, search and the person's own menu in the top bar.
- It looks like an app without any setting. See [Styles](styles.md).
- The first destination answers "what should I do now?": what waits for this person first, then a few key figures, then their own work. *Demo: Today.*
- If the whole app shows one client or one workspace at a time, its name is the title of the app and changing it is the menu under that name (`titleMenu`).

## Where things open

| What | Where | Component |
| --- | --- | --- |
| A record: a client, a case, a risk | A page of its own, with its own address | [Page](components/Page.md) with a `breadcrumb` |
| Many things read one after the other: messages, reviews | A list with the open one beside it | [SplitView](components/SplitView.md) |
| One short question that must be answered first | A dialog | [Dialog](components/Dialog.md) |
| A small task that needs the page behind it: filters, a quick edit | A sheet at the side | [Sheet](components/Sheet.md) |
| A quick look, or a few choices | A popover or a menu | [Popover](components/Popover.md), [DropdownMenu](components/DropdownMenu.md) |

- Anything one might send to a colleague has an address. That includes a chosen tab, a filter and a sort order.
- Never open a dialog from a dialog. If a dialog needs more than about five fields, it is a page.
- Back leads to where one was, at the same place in the list.

## Many records

- [DataTable](components/DataTable.md) for records that are compared, sorted and searched. [List](components/List.md) for a few that are only opened. [Board](components/Board.md) for work that moves between stages, with the list one press away.
- Give each row its address (`getRowHref`), and say with `stacked` what a row is on a phone: its title, one quiet line and its state.
- Filters stand above what they change and can be taken away one by one. Views that people come back to are [Tabs](components/Tabs.md).
- Someone who works in long lists all day can choose compact rows. See [Density](styles.md#density).

*Demo: Register, Work.*

## Saving

- **A setting** takes effect and is saved as it is changed. The page says so once: "Changes are saved at once."
- **A form** has one Save, in an [ActionBar](components/ActionBar.md). It never saves half of what was changed.
- **A task of several pages** shows its [Steps](components/Steps.md) and is kept as a draft from the first one. *Demo: New, in steps.*
- What someone has typed is never thrown away by the app. If they leave with something unsaved, ask.
- Save stays pressable. If something is missing, pressing it says what, at the field.

## Undo first

- If it can be undone, do it at once and offer **Undo** in a [toast](components/Toast.md): moving, archiving, approving, removing from a list.
- Ask first only when it can't be undone: deleting for good, sending to someone outside. Then an AlertDialog says what will happen, and its button repeats the verb: "Delete report", never "OK" or "Yes".

## Waiting

- Up to about a third of a second: show nothing.
- The place where content will be: [Skeleton](components/Progress.md), in the shape of what is coming. In a DataTable, `loading`.
- A button that works: its handler returns the promise and the button shows it.
- Work that goes on for a while, such as an agent: say what is being done and for how long ([Activity](components/Activity.md)), with a way to stop it. Its steps are a [Timeline](components/Timeline.md) with `state`; in a list, a [Status](components/Status.md) with `busy`. *Demo: Agent at work.*
- Longer than a few seconds, and it is known how far it has come: Progress with a number. If it takes minutes, let the person leave and tell them when it is done.
- Never cover the whole page. What does not depend on the wait stays usable.

## Telling people things

| What | How | Component |
| --- | --- | --- |
| What you just did worked | A short message that goes away by itself | [Toast](components/Toast.md) |
| You need to do something, or something is wrong with this page | A notice on the page, which stays until it is dealt with | [Alert](components/Alert.md) |
| This field needs another value | Beside the field | [Field](components/Field.md) |
| Something waits elsewhere in the app | A number on its destination | `count` in [AppShell](components/AppShell.md) |

- Say a thing in one place. No toast for what the page already shows.
- An error never goes away by itself, and nothing one must act on is only in a toast.

## When something is missing

Say what is missing, why, and what to do next. [Empty](components/Empty.md) has a place for each.

- **Nothing yet:** what will be here, and the button that makes the first one.
- **Nothing found:** what was searched for, and a way to clear it.
- **No access:** who can give it.
- **No connection:** what is kept meanwhile, and "Try again".
- **It went wrong:** what still works, in words the reader uses. A code only as an extra line.

*Demo: Missing things.*

## Finding things

- Search in the top bar covers the whole app, records and actions alike: [CommandDialog](components/Command.md), also with Ctrl K or ⌘K.
- The search box above a table searches that table only, and says so: "Search engagements".

## On a phone

- Every task can be finished there. Nothing is left out because the screen is small; a detail that a list hides is on the record's page.
- The main action floats on start pages and lists. A record or a form has its own actions instead, so leave out `primaryAction` there.
- Nothing works only by dragging, by hovering or by a long press.

## Words

- A button says what it does: "Approve", "Send to client". One verb, no "Click here".
- Short sentences and everyday words, in the "you" form. No capitals for emphasis and no exclamation marks.
- Dates as 2027 / 01 / 29 (`formatDate`), and "Today" or "Yesterday" with the time for what is recent. Figures always with their unit.
- One name for one thing in the whole app, in the menu, the title and the button.

## Assistants

- Every form can be filled in by writing or saying what one knows: put the fields in a [Form](components/Form.md), and connect the app's AI once. The person checks the fields and saves.
- One can speak to an assistant as easily as type: a [Dictation](components/Dictation.md) in the [MessageBar](components/MessageBar.md). What was said becomes text that the person reads, and sends themselves.
- An answer shows what it builds on, as a [List](components/List.md) of the records it used, each of them a link.
- An assistant sends, changes and deletes nothing by itself. It shows exactly what it would do, in a [Question](components/Question.md), and the person presses the button.
- What it did to get there can be opened, step by step. How to build it all: [Conversations and agents](conversations.md).
- It says when it does not know. What a person wrote and what the assistant wrote can always be told apart.
- Everything the assistant can do, one can also do without it.

*Demo: Assistant.*
