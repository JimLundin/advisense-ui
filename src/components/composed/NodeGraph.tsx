import * as React from "react";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { cx, focusRing, groundMarked, hoverQuiet, motion, scrollFade, sourceMark, spinning, text, workIcon, workInk, workQuiet } from "../../recipes";
import { own, type PartProps } from "../../lock";
import { useControlled, useLayout } from "../../hooks";
import { onFontsLoaded, useScrollEdges } from "../../measure";
import { placeGraph, type GraphDirection, type GraphGroup, type GraphLink, type GraphNode, type GraphPlaces, type Size } from "../../graph";
import { numbersOf } from "../../sources";
import { Pressable, useStrings } from "../../provider";
import { Icon } from "../base/Icon";
import { Popover, PopoverContent, PopoverDescription, PopoverTitle } from "../base/Popover";
import { SourceRows } from "./Citation";

export type { GraphDirection, GraphGroup, GraphLink, GraphNode };

export interface NodeGraphProps extends PartProps {
  /** What the graph shows: the point of it, in a sentence, for those who can't see it. Required. The boxes and links follow it as a list that only screen readers get. */
  summary: string;
  /** The boxes. More than about twenty are hard to read. */
  nodes: readonly GraphNode[];
  /** The lines between them. One to an id that isn't there is left out. */
  links: readonly GraphLink[];
  /** Frames around nodes that belong together. */
  groups?: readonly GraphGroup[];
  /** Where the lines lead when there is room. In a place that is too narrow for it, the graph turns by itself. Without it they lead down or to the right, whichever makes the graph lower where it stands. */
  direction?: GraphDirection;
  /** The id of the chosen box, when the app decides it. Null when none is. */
  value?: string | null;
  /** The box that is chosen at the start. */
  defaultValue?: string | null;
  /** Called with the id of the box that is pressed, and with null when it is let go. With it every box can be pressed; without it only those with `sources` or `details`, which open at the box. */
  onValueChange?: (id: string | null) => void;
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

interface Drawing extends GraphPlaces { max: number; scale: number; way: GraphDirection }

/**
 * Boxes joined by lines: how something goes from one step to the next, what depends on what, where data comes from. The app gives the
 * boxes and the links; where they stand is worked out here, for the room there is.
 */
export function NodeGraph({ summary, nodes, links, groups = [], direction, value: valueProp, defaultValue = null, onValueChange, ...rest }: NodeGraphProps) {
  const t = useStrings();
  const [scroller, edges] = useScrollEdges<HTMLDivElement>();
  const stage = React.useRef<HTMLDivElement>(null);
  const [drawing, setDrawing] = React.useState<Drawing | undefined>();

  const [value, setValue] = useControlled<string | null>(valueProp, defaultValue, onValueChange);
  const opens = (node: GraphNode) => !!node.sources?.length || (node.details !== undefined && node.details !== null && node.details !== false);
  const canPress = onValueChange !== undefined || nodes.some(opens);

  /* An app may make the lists anew on every render. The graph is laid out again only when what they say is new. */
  const said = JSON.stringify([direction, nodes.map((node) => ({ ...node, details: opens(node), sources: numbersOf(node.sources ?? []) })), links, groups]);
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
      /* Tried in turn until one fits: as asked, turned, and both again with narrower boxes. When nothing is asked, the lower of two that fit. */
      let best: Drawing | undefined, fits = false;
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
        for (const way of direction ? [direction, turned[direction]] : (["down", "right"] as const)) {
          const places = placeGraph(way, gap, nodes, links, groups, { node: (id) => node.get(id) ?? { width: 0, height: 0 }, link: (i) => link.get(String(i)), group: (id) => group.get(id) });
          const fit = places.width * UNSEEN <= room;
          if (!best || (fit ? !fits || places.height < best.height : !fits && places.width < best.width)) best = { ...places, max, scale: 1, way };
          fits ||= fit;
          if (fits && direction) break;
        }
        if (fits) break;
      }
      el.style.setProperty("--adv-node-width", `${best!.max}px`);
      el.dataset.advWidth = `${best!.max}px`;
      const fit = room / best!.width;
      setDrawing({ ...best!, scale: fit >= 1 || fit < SMALLEST ? 1 : fit });
    };
    const observer = new ResizeObserver(draw);
    observer.observe(place);
    const forget = onFontsLoaded(draw);
    draw();
    return () => { forget(); observer.disconnect(); };
  }, [said, scroller]);

  /* What a box opens goes away from the middle of the graph, beside the way the lines lead, so that the other boxes can still be seen and pressed. */
  const beside = (id: string) => {
    const p = drawing?.nodes.get(id);
    if (!drawing || !p) return "bottom";
    return drawing.way === "right" || drawing.way === "left" ? (p.y + p.height / 2 < drawing.height / 2 - 1 ? "top" : "bottom") : p.x + p.width / 2 < drawing.width / 2 - 1 ? "left" : "right";
  };
  const at = (p: { x: number; y: number } | undefined): React.CSSProperties => (p ? { left: p.x, top: p.y } : { visibility: "hidden" });
  const oneLine = (label: string) => label.replace(/\n/g, " ");
  const name = new Map([
    ...groups.map((group): [string, string] => [group.id, oneLine(group.label)]),
    ...nodes.map((node): [string, string] => [node.id, [oneLine(node.label), node.description, node.state && t.state[node.state]].filter(Boolean).join(", ")]),
  ]);
  const linked = new Set(links.flatMap((link) => [link.from, link.to]));
  return (
    <figure className="adv:m-0 adv:w-full adv:min-w-0 adv:break-inside-avoid adv:text-ink" {...own(rest)}>
      <div ref={scroller} role={canPress ? "group" : "img"} aria-label={summary} tabIndex={edges === "none" ? undefined : 0} className={cx("adv:overflow-x-auto adv:overscroll-x-contain adv:p-1", focusRing, scrollFade[edges])}>
        <div className="adv:mx-auto" style={drawing ? { width: Math.floor(drawing.width * drawing.scale), height: drawing.height * drawing.scale } : undefined}><div ref={stage} className="adv:relative adv:origin-top-left" style={drawing ? { width: drawing.width, height: drawing.height, transform: `scale(${drawing.scale})` } : undefined}>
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
              {drawing?.links.map(({ index, path, heads }) => <g key={index} className={value !== null && (links[index]?.from === value || links[index]?.to === value) ? "adv:text-ink" : undefined} stroke="currentColor"><path d={path} strokeDasharray={links[index]?.dashed ? "2 5" : undefined} />{heads.map((head, i) => <path key={i} d={head} />)}</g>)}
            </g>
          </svg>
          {nodes.map((node) => {
            const { kind = "step", state, description } = node;
            const sign = state ? workIcon[state] : signs[kind];
            const quiet = workQuiet(state);
            const p = drawing?.nodes.get(node.id);
            const on = value === node.id, open = opens(node);
            const look = cx(box, kinds[kind], state === "asking" && groundMarked);
            const place = { "data-adv-node": node.id, style: at(p) };
            /* After the last word, so that the words stay in the middle: the numbers of its sources, or a sign that there is more. */
            const end = node.sources?.length
              ? <span className={cx(sourceMark, "adv:-my-1")}><span className="adv:sr-only">{t.sourcesNamed("", node.sources.length)}</span>{numbersOf(node.sources)}</span>
              : open && <span className={cx(text.muted, "adv:-my-1 adv:inline-flex adv:align-middle")}><Icon name="expand_more" size={16} /></span>;
            const inside = (
              <>
                {sign && <span className={cx("adv:flex adv:flex-none", state && state !== "asking" && workInk[state], state === "running" && spinning)}><Icon name={sign} size={16} /></span>}
                <span className="adv:flex adv:flex-col adv:text-center">
                  <span className={cx(words(node.label), quiet && text.muted)}>{node.label}{end && <span className="adv:whitespace-nowrap">{"\u00a0"}{end}</span>}</span>
                  {description && <span className={cx(text.help, words(description))}>{description}</span>}
                </span>
              </>
            );
            if (!open && !onValueChange) return <div key={node.id} {...place} className={look}>{inside}</div>;
            const pressable = cx(look, focusRing, motion, hoverQuiet, "adv:cursor-pointer adv:pointer-coarse:min-h-11", on && "adv:border-chosen adv:shadow-[0_0_0_1px_var(--adv-chosen)] adv:fc-selected");
            if (!open) return <Pressable key={node.id} {...place} className={pressable} aria-pressed={on} onClick={() => setValue(on ? null : node.id)}>{inside}</Pressable>;
            /* Another box may have been chosen by the press that closes this one. */
            return (
              <Popover key={node.id} open={on} onOpenChange={(next) => { if (next) setValue(node.id); else if (on) setValue(null); }}>
                <BasePopover.Trigger {...place} className={pressable}>{inside}</BasePopover.Trigger>
                <PopoverContent side={beside(node.id)}>
                  <PopoverTitle>{oneLine(node.label)}</PopoverTitle>
                  {description && <PopoverDescription>{description}</PopoverDescription>}
                  <div className="adv:mt-3 adv:flex adv:min-w-0 adv:flex-col adv:gap-3">{node.details}{!!node.sources?.length && <SourceRows sources={node.sources} />}</div>
                </PopoverContent>
              </Popover>
            );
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
