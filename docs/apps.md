# How our apps behave

One way of working for every app we build, so that someone who knows one of them knows the next. These rules are ours (2026-12-23, agents first since 2026-12-25). [Styles](styles.md) says how an app looks, this page says what it does. Where a rule names a component, its guide has the details.

Every rule can be tried in the "Engagements" demo: `npm run demo`, then open `dist/demo/app.html`. "Risk workspace" and "Tasks" work the same way.

## Agents do the work

A person gives work, reviews it and approves it. They don't do it. Design for that first: every screen helps with one of the three, or shows what the work is about.

| The person | Where | Built from |
| --- | --- | --- |
| **Gives work** in their own words | From everywhere: the box on the start page, the main action on every other page, and the search | [MessageBar](components/MessageBar.md), `primaryAction` in [AppShell](components/AppShell.md), `onAsk` in [Command](components/Command.md) |
| **Agrees on the plan** before a new piece of work begins | On the page of the work | [Facts](components/Facts.md), a [Timeline](components/Timeline.md) of waiting steps, a [Question](components/Question.md) with "Start" |
| **Follows it**, if they want to. They can add something or stop it | The same page | [Activity](components/Activity.md) around the Timeline, `onStop` in MessageBar |
| **Reviews** what came out | One list of what waits, the most pressing first, with the open one beside it | [SplitView](components/SplitView.md), [List](components/List.md) with a [Status](components/Status.md) |
| **Decides** | At the end of what they read | Question. What they write instead goes back to the agent |

*Demo: For you, Work, Give a task.*

**Giving work**

- One box, and no form. The agent asks for what it lacks, or says what it assumed.
- A task given on a page is about what is on that page: `#/give/E-318`, not a field to choose it in. The same goes for rows that are selected in a table.
- The plan says what the person will get, what is read and when they are asked. Work that comes back on a schedule needs no plan each time.

**Reviewing**

- What waits for the person is counted on its destination and comes first on the start page. A row says what is asked of them ("Read and send", "Choose a way"), not that the agent is done.
- The page of a piece of work has one order: what was asked, what was done (folded), what came out, the question.
- Show the result itself and what changes, not a report about it: a [FileDiff](components/FileDiff.md) for text, Facts with `before` for values.
- Say in every result what it is built on and what was not checked. That is what the person has to look at.
- After a decision, the next thing that waits stands under it.

**Deciding**

- One question, with verbs as answers. The person who disagrees writes what should change, and the work comes back.
- Words are never a yes. Nothing is approved by leaving a page or by waiting.
- What can be undone is done at once with Undo. Of what can't, the question says so.

**What an agent may do by itself**

- The person decides, for each agent and each kind of step: does it itself, asks first, never. *Demo: Agents.*
- Sending something outside the company always asks first, and no setting changes that.
- What was done without asking is listed on the start page, with a way to take it back.

**Feedback**

Everything a person writes or says to an agent is kept and used as feedback, on the app and on the agent. People say what is wrong while they do something else, and rarely open a form to write it down.

- There is no "Send feedback" page, no rating and no pop-up that asks for one. Nobody marks what is feedback, and the app doesn't sort it while they write: that is work for whoever reads it later.
- It comes from every box to an agent: the start page, the search, "Give a task", a piece of work, an answer in one's own words, and what fills in a form. What is written to a person, or only searched for, is not kept.
- The agent does what was asked. When there is nothing to do ("the dates are hard to read"), it says thank you and who sees it.
- After a no, the box asks why. That is the most useful feedback there is, and it can be left out.
- **Tell people before they write,** once and plainly, on every page with such a box, until they close it: that it is kept, what for, and where to see and remove it.
- One page shows all that is kept from oneself, with what came of it ("Fixed", "In use") and a way to remove it. What came of it also stands on the start page.
- Keep the words, the page and the time. What is on the page doesn't go along. But people write client names and figures in their own words: decide in your app who reads this, for how long it is kept, and what must be taken out.

Built from [MessageBar](components/MessageBar.md), an [Alert](components/Alert.md) with `onDismiss`, and a [List](components/List.md). Where it is kept is up to the app. *Demo: write anything on For you, and open "Your feedback" in the menu under your name.*

**By hand**

- Everything an agent can do, one can also do oneself: open a form, edit a record, move a card. It never leads. It stands in a menu or as a quiet button, and is called "by hand" where an agent does the same.

## Start here

- An app stands in one [AppShell](components/AppShell.md): three to five destinations, one main action, which gives work, and at the end of the top bar search, "Your apps" and the person's own menu, in that order (`search`, `apps`, `account`). The logo leads to the Home of these apps. Apps that are kept apart, such as those for clients and those for ourselves, each have a list and a Home of their own.
- Run [the check for apps](check.md) with your tests. It says where the app goes around the library.
- It looks like an app without any setting. See [Styles](styles.md).
- The first destination answers "what should I do now?": what waits for this person's decision, then what is being worked on, then what was done without asking and a few key figures. It ends in the box to give work, or has it as its main action when it is a wide page of figures. *Demo: For you; Overview in "Risk workspace".*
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

- [DataTable](components/DataTable.md) for records that are compared, sorted and searched. [List](components/List.md) for a few that are only opened. [Board](components/Board.md) for things in stages, with the list one press away.
- Give each row its address (`getRowHref`), and say with `stacked` what a row is on a phone: its title, one quiet line and its state.
- Filters stand above what they change and can be taken away one by one. Views that people come back to are [Tabs](components/Tabs.md).
- Someone who works in long lists all day can choose compact rows. See [Density](styles.md#density).

*Demo: Register, as a list and as a board.*

## Saving

- **A setting** takes effect and is saved as it is changed. The page says so once: "Changes are saved at once."
- **A form** has one Save, in an [ActionBar](components/ActionBar.md). It never saves half of what was changed.
- **A task of several pages** shows its [Steps](components/Steps.md) and is kept as a draft from the first one. *Demo: By hand, in steps.*
- What someone has typed is never thrown away by the app. If they leave with something unsaved, ask.
- Save stays pressable. If something is missing, pressing it says what, at the field.

## Undo first

- If it can be undone, do it at once and offer **Undo** in a [toast](components/Toast.md): moving, archiving, approving, removing from a list.
- Ask first only when it can't be undone: deleting for good, sending to someone outside. Then an AlertDialog says what will happen, and its button repeats the verb: "Delete report", never "OK" or "Yes".

## Waiting

- Up to about a third of a second: show nothing.
- The place where content will be: [Loaded](components/Loaded.md) with the `shape` of what is coming. In a DataTable, `loading`.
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

- **Nothing yet:** what will be here, and the button that has an agent make the first one. Making it by hand is the second button.
- **Nothing found:** what was searched for, and a way to clear it.
- **No access:** who can give it. For a whole app or page: [DeadEnd](components/DeadEnd.md).
- **It could not be read:** say that, never "nothing here". Everything an app reads stands in a [Loaded](components/Loaded.md), which can't be given data without the error.
- **No connection:** what is kept meanwhile, and "Try again".
- **It went wrong:** what still works, in words the reader uses. A code only as an extra line.

*Demo: Missing things.*

## Finding things

- Search in the top bar covers the whole app, records and actions alike: `search` in [AppShell](components/AppShell.md), also with Ctrl K or ⌘K. With `onAsk`, what is written there can also be given to an agent.
- The search box above a table searches that table only, and says so: "Search engagements".

## On a phone

- Every task can be finished there. Nothing is left out because the screen is small; a detail that a list hides is on the record's page.
- The main action floats on start pages and lists. On a record it stays, and gives work about that record. A form, and a page that ends in a MessageBar, have their own, so pass `primaryAction={null}` there.
- Nothing works only by dragging, by hovering or by a long press.

## Words

- A button says what it does: "Approve", "Send to client". One verb, no "Click here".
- Short sentences and everyday words, in the "you" form. No capitals for emphasis and no exclamation marks.
- Dates as 2027 / 01 / 29 (`formatDate`), and "Today" or "Yesterday" with the time for what is recent. Figures always with their unit.
- The exact moment where it is evidence, with its zone: 2027 / 01 / 29, 14:05 UTC (`formatDateTime`).
- Time passed as "5 h" ([Age](components/Age.md)), large amounts in one unit for the whole column (`formatAmount`), and the states of work with the same words and colours (`WorkStatus` in [Status](components/Status.md)).
- One name for one thing in the whole app, in the menu, the title and the button.

## Agents

What an agent must do wherever it appears, on top of [Agents do the work](#agents-do-the-work).

- What it did to get there can be opened, step by step. How to build it all: [Conversations and agents](conversations.md).
- It says when it does not know, and what it did not check. What a person wrote and what an agent wrote can always be told apart, in a conversation and in the history of a record.
- One can speak as easily as type: a [Dictation](components/Dictation.md) in the [MessageBar](components/MessageBar.md). What was said becomes text that the person reads, and sends themselves.
- Every form can be filled in by writing or saying what one knows: put the fields in a [Form](components/Form.md), and connect the app's AI once. The person checks the fields and saves.
- **An app without agents** follows the rest of this page. Its main action is then what the person makes there, and "For you" is what waits for them.
