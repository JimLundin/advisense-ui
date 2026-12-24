import * as React from "react";
import { cx, focusRing, groundMarked, own, scrollFade, spinning, text, workIcon, type PartProps, type WorkState } from "../recipes";
import { placeGraph, type GraphPlaces, type Size } from "../graph";
import { useLayout, useScrollEdges } from "../hooks";
import { useStrings } from "../provider";
import { Icon } from "./Icon";

/** Where the lines of a graph lead. */
export type GraphDirection = "down" | "right" | "up" | "left";

export interface GraphNode {
  /** The id that links and groups refer to. */
  id: string;
  /** The words in the box. Keep them to a few: the box grows with them. A line break is kept. */
  label: string;
  /** What came of it or what it is about, in a few quiet words under the label: "14 contracts". */
  description?: string;
  /** How far it has come, when the graph shows work that is going on: the same states and signs as on a TimelineItem. */
  state?: WorkState;
  /** What it is: a "step" (default), a "decision" with several ways on, a "store" of data, or an "end", which is also where it starts. */
  kind?: "step" | "decision" | "store" | "end";
  /** The id of the group it stands in. */
  group?: string;
}
export interface GraphLink {
  /** The id of the node it starts at, or of a group. */
  from: string;
  /** The id of the node it leads to, or of a group. */
  to: string;
  /** A word or two on the line: "yes", "every night". */
  label?: string;
  /** Which ends have an arrowhead. Default "end". */
  arrow?: "end" | "both" | "none";
  /** A dashed line, for a link that is weaker or only happens at times. */
  dashed?: boolean;
}
export interface GraphGroup {
  /** The id that nodes refer to. */
  id: string;
  /** Its name, above the nodes in it. */
  label: string;
  /** The id of the group that this group stands in. */
  group?: string;
}

export interface NodeGraphProps extends PartProps {
  /** What the graph shows: the point of it, in a sentence, for those who can't see it. Required. The boxes and links follow it as a list that only screen readers get. */
  summary: string;
  /** The boxes. More than about twenty are hard to read. */
  nodes: readonly GraphNode[];
  /** The lines between them. One to an id that isn't there is left out. */
  links: readonly GraphLink[];
  /** Frames around nodes that belong together. */
  groups?: readonly GraphGroup[];
  /** Where the lines lead when there is room. In a place that is too narrow for it, the graph turns by itself. Default "down". */
  direction?: GraphDirection;
}

const turned: Record<GraphDirection, GraphDirection> = { down: "right", right: "down", up: "left", left: "up" };
/** The widest a box may be and the room beside it, from the first try to the last, in the pixels of a page at its usual text size. */
const TRIES = [[208, 28], [168, 24], [144, 20], [120, 12]] as const;

/** A graph that is only a little too wide is drawn smaller, down to this. A wider one scrolls sideways, because its words could not be read. */
const SMALLEST = 0.85;
/** So little smaller that nobody sees it. It is better than narrower boxes, which break the words more. */
const UNSEEN = 0.93;

const box = "adv:absolute adv:flex adv:w-max adv:max-w-(--adv-node-width) adv:min-w-min adv:items-center adv:justify-center adv:gap-1.5 adv:border adv:py-2 adv:type-body-sm";
const kinds = {
  step: "adv:rounded-(--adv-shape-item) adv:border-hairline adv:bg-panel adv:px-3 adv:text-ink adv:shadow-(--adv-shadow-panel)",
  decision: "adv:rounded-(--adv-shape-item) adv:border-chosen adv:bg-panel adv:px-3 adv:text-ink",
  store: "adv:rounded-(--adv-shape-item) adv:border-hairline adv:bg-panel adv:px-3 adv:text-ink adv:shadow-(--adv-shadow-panel)",
  end: "adv:rounded-pill adv:border-transparent adv:bg-surface-subtle adv:px-4 adv:text-ink",
} as const;
const signs = { step: undefined, end: undefined, decision: "alt_route", store: "database" } as const;
/** A word is only broken when it is longer than any name should be: an address, a number of an account. Others make their box wider. */
const words = (label: string) => cx("adv:text-balance adv:whitespace-pre-line", /\S{25}/.test(label) ? "adv:min-w-0 adv:wrap-anywhere" : "adv:wrap-normal");

interface Drawing extends GraphPlaces { max: number; scale: number }

/**
 * Boxes joined by lines: how something goes from one step to the next, what depends on what, where data comes from. The app gives the
 * boxes and the links; where they stand is worked out here, for the room there is.
 */
export function NodeGraph({ summary, nodes, links, groups = [], direction = "down", ...rest }: NodeGraphProps) {
  const t = useStrings();
  const [scroller, edges] = useScrollEdges<HTMLDivElement>();
  const stage = React.useRef<HTMLDivElement>(null);
  const [drawing, setDrawing] = React.useState<Drawing | undefined>();

  /* An app may make the lists anew on every render. The graph is laid out again only when what they say is new. */
  const said = JSON.stringify([direction, nodes, links, groups]);
  const given = React.useRef({ direction, nodes, links, groups });
  useLayout(() => { given.current = { direction, nodes, links, groups }; });

  /* The boxes are as large as their words, which only the browser knows. So they are drawn, measured, and then put in their places. */
  useLayout(() => {
    const el = stage.current, place = scroller.current;
    if (!el || !place) return;
    let last = "";
    const draw = () => {
      const { direction, nodes, links, groups } = given.current;
      const all = (name: string) => new Map(Array.from(el.querySelectorAll<HTMLElement>(`[data-adv-${name}]`), (part): [string, Size] => [part.getAttribute(`data-adv-${name}`)!, { width: part.offsetWidth, height: part.offsetHeight }]));
      const room = place.clientWidth - 2 * parseFloat(getComputedStyle(place).paddingLeft);
      if (room <= 0) return;
      const scale = parseFloat(getComputedStyle(el).fontSize) / 16 || 1;
      /* Tried in turn until one fits: as asked, turned, and both again with narrower boxes. */
      let best: Drawing | undefined;
      const sizes: string[] = [];
      for (const [width, gap] of TRIES) {
        const max = Math.round(width * scale);
        el.style.setProperty("--adv-node-width", `${max}px`);
        const [node, link, group] = [all("node"), all("link"), all("group")];
        sizes.push(JSON.stringify([...node.values(), ...link.values()]));
        if (width === TRIES[0][0]) {
          const now = `${room} ${sizes[0]}`;
          if (now === last) { el.style.setProperty("--adv-node-width", el.dataset.advWidth ?? ""); return; }
          last = now;
        }
        for (const way of [direction, turned[direction]]) {
          const places = placeGraph(way, gap, nodes, links, groups, { node: (id) => node.get(id) ?? { width: 0, height: 0 }, link: (i) => link.get(String(i)), group: (id) => group.get(id) });
          if (!best || places.width < best.width) best = { ...places, max, scale: 1 };
          if (best.width * UNSEEN <= room) break;
        }
        if (best!.width * UNSEEN <= room) break;
      }
      el.style.setProperty("--adv-node-width", `${best!.max}px`);
      el.dataset.advWidth = `${best!.max}px`;
      const fit = room / best!.width;
      setDrawing({ ...best!, scale: fit >= 1 || fit < SMALLEST ? 1 : fit });
    };
    const observer = new ResizeObserver(draw);
    observer.observe(place);
    document.fonts?.addEventListener("loadingdone", draw);
    draw();
    return () => { observer.disconnect(); document.fonts?.removeEventListener("loadingdone", draw); };
  }, [said, scroller]);

  const at = (p: { x: number; y: number } | undefined): React.CSSProperties => (p ? { left: p.x, top: p.y } : { visibility: "hidden" });
  const oneLine = (label: string) => label.replace(/\n/g, " ");
  const name = new Map([
    ...groups.map((group): [string, string] => [group.id, oneLine(group.label)]),
    ...nodes.map((node): [string, string] => [node.id, [oneLine(node.label), node.description, node.state && t.state[node.state]].filter(Boolean).join(", ")]),
  ]);
  const linked = new Set(links.flatMap((link) => [link.from, link.to]));
  return (
    <figure className="adv:m-0 adv:w-full adv:min-w-0 adv:break-inside-avoid adv:text-ink" {...own(rest)}>
      <div ref={scroller} role="img" aria-label={summary} tabIndex={edges === "none" ? undefined : 0} className={cx("adv:overflow-x-auto adv:overscroll-x-contain adv:p-1", focusRing, scrollFade[edges])}>
        <div style={drawing ? { width: Math.floor(drawing.width * drawing.scale), height: drawing.height * drawing.scale } : undefined}><div ref={stage} className="adv:relative adv:origin-top-left" style={drawing ? { width: drawing.width, height: drawing.height, transform: `scale(${drawing.scale})` } : undefined}>
          {groups.map((group) => {
            const area = drawing?.groups.get(group.id);
            return (
              <div key={group.id} className="adv:absolute adv:rounded-(--adv-shape-item) adv:border adv:border-hairline" style={{ ...at(area), width: area?.width, height: area?.height }}>
                {group.label && <span data-adv-group={group.id} className={cx(text.meta, words(group.label), "adv:block adv:w-max adv:max-w-(--adv-node-width) adv:px-3 adv:py-1.5")}>{group.label}</span>}
              </div>
            );
          })}
          <svg aria-hidden width={drawing?.width} height={drawing?.height} className={cx(text.muted, "adv:absolute adv:inset-0 adv:overflow-visible")}>
            <g fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
              {drawing?.links.map(({ index, path, heads }) => <React.Fragment key={index}><path d={path} strokeDasharray={links[index]?.dashed ? "2 5" : undefined} />{heads.map((head, i) => <path key={i} d={head} />)}</React.Fragment>)}
            </g>
          </svg>
          {nodes.map((node) => {
            const { kind = "step", state, description } = node;
            const sign = state ? workIcon[state] : signs[kind];
            const quiet = state === "waiting" || state === "stopped";
            const p = drawing?.nodes.get(node.id);
            return <div key={node.id} data-adv-node={node.id} className={cx(box, kinds[kind], state === "asking" && groundMarked)} style={at(p)}>{sign && <span className={cx("adv:flex adv:flex-none", quiet && text.muted, state === "failed" && "adv:text-status-red-text", state === "running" && spinning)}><Icon name={sign} size={16} /></span>}<span className="adv:flex adv:flex-col adv:text-center"><span className={cx(words(node.label), quiet && text.muted)}>{node.label}</span>{description && <span className={cx(text.help, words(description))}>{description}</span>}</span></div>;
          })}
          {links.map((link, i) => link.label && <span key={i} data-adv-link={i} className={cx(text.meta, words(link.label), "adv:absolute adv:w-max adv:max-w-(--adv-node-width) adv:text-center")} style={at(drawing?.links.find((l) => l.index === i)?.label)}>{link.label}</span>)}
        </div></div>
      </div>
      <ul className="adv:sr-only">
        {links.filter((link) => name.has(link.from) && name.has(link.to)).map((link, i) => <li key={i}>{t.linkedTo(name.get(link.from)!, name.get(link.to)!, link.label)}</li>)}
        {nodes.filter((node) => !linked.has(node.id)).map((node) => <li key={node.id}>{name.get(node.id)}</li>)}
      </ul>
    </figure>
  );
}
