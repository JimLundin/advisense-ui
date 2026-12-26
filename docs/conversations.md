# Conversations and agents

How a chat with an assistant is built, from small parts to a whole page. There is no "agent chat" component. Each part is general, does one thing and is used elsewhere too, and the app puts them together. An app that shows an agent's work without a chat (a queue of jobs, a review page) uses the same parts without the messages.

In our apps a conversation belongs to a piece of work: it begins with the task, and ends with a question to decide. Give it its page in the list of work, not a tab of its own beside the app. See [Agents do the work](apps.md#agents-do-the-work).

*Demo: Work, in "Engagements" (`npm run demo`). The page of a piece of work is `demo/work.tsx`.*

## The layers

| Layer | Parts | Made of |
| --- | --- | --- |
| **1. Signs and pieces** | [Icon](components/Icon.md), [Button](components/Button.md), [Spinner, Writing](components/Progress.md), [Code, CodeBlock, CopyButton](components/Code.md), [Attachment](components/Attachment.md), [Collapsible](components/Accordion.md), [Separator](components/ScrollArea.md) | tokens and recipes |
| **2. One thing that is said or done** | [Markdown](components/Markdown.md): an answer. [Activity](components/Activity.md): a piece of work. [Plan](components/Plan.md): its steps, from the suggestion to the end. [Timeline](components/Timeline.md): what happened. [FileDiff](components/FileDiff.md): a change. [Question](components/Question.md): something to decide | layer 1 |
| **3. One turn, and the box to write in** | [Message](components/Message.md), [MessageBar](components/MessageBar.md) | hold layers 1 and 2 |
| **4. The conversation** | [Page](components/Page.md), or a [SplitView](components/SplitView.md) with the conversations beside it | holds layer 3 |

A part only knows the ones below it, and only by their props. A Message doesn't know what an Activity is; it gives its content room. So a new kind of content needs no change in the layers above.

## From what an agent sends to a part

| What comes | Part |
| --- | --- |
| Text | `Markdown`, with `busy` while it grows |
| A graph of boxes and lines | Nothing extra: `Markdown` draws a Mermaid flowchart with [NodeGraph](components/NodeGraph.md). Tell the model that it may write one |
| What the answer builds on | The `sources` of [Markdown](components/Markdown.md#sources): small marks in the text and in the boxes of a graph. At the end a `List` with `numbered`, when the whole list matters |
| A plan whose parts depend on each other | [NodeGraph](components/NodeGraph.md), with a `state` on each box. When the steps only follow each other, a Plan is enough |
| A plan to agree on | [Plan](components/Plan.md), with a `Question` at the end of the conversation. After the yes the same Plan runs |
| A tool call | `TimelineItem` with a `state`. Its title says what is done in the person's words. What went in and came out goes in `details` |
| Several calls after each other | An `Activity` around the `Timeline`. While it works, its `label` is what is being done now. Afterwards it is one quiet line: "Read 14 contracts" |
| Thinking | An `Activity` with the text inside |
| A call that needs approval | The step gets `state="asking"`, and a `Question` stands under the Activity, in plain sight. Its `options` are to do it or not |
| A question to the person, or suggested next steps | The same `Question`, with the ways to go on as its `options`. The person can always answer in their own words |
| A changed file | `FileDiff` |
| A call that failed | `state="failed"`, and in the step's text what it means for the answer |
| Another agent that was started | An `Activity` with its own `Timeline`, inside the `details` of the step |
| Records it built on | `List` of links |
| Files | `Attachment` |
| The run was stopped | `state="stopped"` on the Activity and on the step it was at |
| A new day, a shortened history | `Separator` with a `label` |

## Rules

- **The answer comes first.** Steps are folded and quiet once the work is over. What must not be missed never stands only in a folded part: a question, a failure that changes the answer.
- **One question at a time, and no row of suggested replies.** Something to approve, something to choose and something suggested look the same: a Question with options, at the end of the answer. Ask only when the work depends on it.
- **Words, not names of functions.** "Searched the client's documents", not `search_documents`. The name can stand in the details.
- **One thing turns at a time,** the work that is going on now.
- **It can be stopped.** Give [MessageBar](components/MessageBar.md) `onStop` as long as something is being done. What has come so far stays.
- **One place to write.** Under a conversation it is the MessageBar. An open [Question](components/Question.md#over-a-message-box) scrolls to it and becomes one box with it: the options are rows, and the field is the last one. For an approval, set `hideOwnWords`: a remark is then a message, and never a yes.
- **What is written here is feedback.** All of it is kept, and people are told so before they write. See [Feedback](apps.md#agents-do-the-work).
- **Nothing leaves without a yes.** See [Agents do the work](apps.md#agents-do-the-work).
- **What a model writes is not trusted.** Show it with `Markdown`, never as HTML.

## What the app does

The library draws. The app keeps the messages, talks to the model, saves drafts and decides what needs approval. It knows no format of any vendor: map the events you get to the parts above in one place in your app.

**Feedback** is kept in one place in the app: the function that sends words to a model also stores them, with the page and the time, unless the person removed them. The model needs to know nothing of it.
