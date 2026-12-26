/** Reads a node graph that is written as text, and works out where its boxes and lines go. Kept apart from the drawing, as the reading of Markdown is. */
import { Graph, layout } from "@dagrejs/dagre";
import type { ReactNode } from "react";
import { decode } from "./markdown";
import type { Source } from "./sources";
import type { WorkState } from "./recipes";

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
  /** What it builds on. Their numbers stand in the box, and a press on it opens them there. */
  sources?: readonly Source[];
  /** More about it: text, Facts, a link to its page. A press on the box opens it there. */
  details?: ReactNode;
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

/* ---------- Reading ---------- */

/** Without a `direction` the text leaves it open: from the top down is what everyone writes, also where nobody chose it. */
export interface GraphText { direction?: GraphDirection; nodes: GraphNode[]; links: GraphLink[]; groups: GraphGroup[]; title?: string }

/** A longer graph is not drawn: nobody can read it, and a text from a stranger must not hold up the page. */
const MOST = { signs: 20_000, nodes: 60, links: 120 };

const directions: Record<string, GraphDirection> = { BT: "up", LR: "right", RL: "left" };
/** The brackets around the name of a box, longest first, and what they stand for. */
const brackets: ReadonlyArray<readonly [string, readonly string[], GraphNode["kind"]]> = [
  ["(((", [")))"], "end"], ["((", ["))"], "end"], ["([", ["])"], "end"], ["[(", [")]"], "store"], ["[[", ["]]"], "step"],
  ["[/", ["/]", "\\]"], "step"], ["[\\", ["\\]", "/]"], "step"], ["{{", ["}}"], "step"], ["{", ["}"], "decision"],
  ["(", [")"], "step"], ["[", ["]"], "step"], [">", ["]"], "step"],
];
/** The same as words: A@{ shape: diamond }. */
const shapes: Record<string, GraphNode["kind"]> = {
  diam: "decision", diamond: "decision", decision: "decision", question: "decision", cyl: "store", cylinder: "store", database: "store", db: "store",
  stadium: "end", terminal: "end", pill: "end", circle: "end", circ: "end", start: "end", stop: "end", "dbl-circ": "end", "double-circle": "end",
};

/** The words of a box or a line: without quotes, line breaks as line breaks, and without the signs for a look, which is ours. */
const words = (text: string) => decode(text.trim().replace(/^"([^]*)"$/, "$1").replace(/^`([^]*)`$/, "$1").replace(/<br\s*\/?>|\\n/gi, "\n").replace(/<\/?(?:b|i|u|em|strong|small|code)>|\*\*|\bfa[bsr]?:fa-[\w-]+/gi, "").replace(/#(\w+);/g, (_, name: string) => (/^\d+$/.test(name) ? `&#${name};` : `&${name};`)))
  .split("\n").map((line) => line.trim()).filter(Boolean).join("\n");

/** The longest name of a sign, as in "#quot;", with its "#". */
const LONGEST_NAME = 32;

/**
 * The part between two lines of "---" at the top, if there is one, and the graph after it. Read line by line: every pattern in this
 * file has to stay quick on a text made to be slow, so none tries the same spaces in two ways.
 */
function parts(text: string): { front: string; body: string } {
  const lines = text.trimStart().split("\n");
  const end = lines[0].trimEnd() === "---" ? lines.findIndex((line, i) => i > 0 && line.trim() === "---") : -1;
  return end < 0 ? { front: "", body: text } : { front: lines.slice(1, end).join("\n"), body: lines.slice(end + 1).join("\n") };
}

/** The statements of a text. A line or a semicolon ends one, but not inside quotes. */
function statements(text: string): string[] {
  const out = [""];
  let quoted = false;
  for (const sign of text) {
    if (sign === "\"") quoted = !quoted;
    if (sign === "\n" || (sign === ";" && !quoted && !/#\w+$/.test(out[out.length - 1].slice(-LONGEST_NAME)))) { if (!quoted) { out.push(""); continue; } }
    out[out.length - 1] += sign;
  }
  return out.map((s) => s.trim()).filter(Boolean);
}

/**
 * Reads a flowchart written the way Mermaid writes it, which is what models answer with. Colours, classes and scripts in it are left out.
 * Undefined when it is another kind of drawing, or when any of it can't be read: a graph with a part missing would say something else.
 */
export function readGraph(text: string): GraphText | undefined {
  if (text.length > MOST.signs) return undefined;
  const { front, body } = parts(text);
  let title = /^[ \t]*title:[ \t]*(\S.*)$/m.exec(front)?.[1];
  const [first, ...rest] = statements(body.replace(/^((?:"[^"\n]*"|[^"\n])*?)(?:^|\s)%%.*$/gm, "$1").replace(/^[ \t]*accDescr\s*\{[^}]*\}/gm, ""));
  const head = /^(?:flowchart|graph)(?:-elk)?(?:\s+(TB|TD|BT|LR|RL))?$/.exec(first ?? "");
  if (!head) return undefined;

  const nodes = new Map<string, GraphNode>();
  const groups = new Map<string, GraphGroup>();
  const links: GraphLink[] = [];
  const inside: string[] = [];

  /** Reads one statement from left to right: boxes, a line, boxes, a line… False when something in it can't be read. */
  const read = (line: string): boolean => {
    let at = 0;
    const take = (pattern: RegExp) => { const m = pattern.exec(line.slice(at)); if (m) at += m[0].length; return m; };
    const box = (): string | undefined => {
      /* A sign that starts a line ("--", "-.", "==") is not part of the id before it. */
      const id = take(/^\s*((?:[\p{L}\p{N}_]|[.\-/](?=[\p{L}\p{N}_]))+)/u)?.[1];
      if (id === undefined) return undefined;
      const node = nodes.get(id) ?? { id, label: id };
      const known = nodes.has(id);
      if (!known) nodes.set(id, node);
      if (inside.length && node.group === undefined && !known) node.group = inside[inside.length - 1];
      const open = brackets.find(([sign]) => line.startsWith(sign, at));
      if (open) {
        at += open[0].length;
        const quoted = take(/^\s*"[^"]*"\s*/);
        const from = at;
        const ends = open[1].map((sign) => [line.indexOf(sign, at), sign.length] as const).filter(([i]) => i >= 0).sort((a, b) => a[0] - b[0])[0];
        if (!ends || (quoted && ends[0] !== at)) return undefined;
        at = ends[0] + ends[1];
        node.label = words(quoted?.[0] ?? line.slice(from, ends[0])) || id;
        node.kind = open[2];
      } else {
        const said = take(/^@\{([^}]*)\}/)?.[1];
        if (said !== undefined) {
          const label = /\blabel:\s*("[^"]*"|[^,]+)/.exec(said)?.[1];
          if (label) node.label = words(label) || id;
          node.kind = shapes[/\bshape:\s*"?([\w-]+)/.exec(said)?.[1] ?? ""] ?? node.kind;
        }
      }
      take(/^:::[\w-]+/);
      return id;
    };
    const boxes = (): string[] | undefined => {
      const all: string[] = [];
      do { const id = box(); if (id === undefined) return undefined; all.push(id); } while (take(/^\s*&/));
      return all;
    };
    let from = boxes();
    if (!from) return false;
    while (take(/^\s*$/) === null) {
      take(/^\s*[\w-]+@(?=[-=<~])/); // the id of a line
      const sign = take(/^\s*([<xo](?=[-=]))?(~{3,}|-{2,}|={2,}|-\.+-?)([>]|[xo](?=[\s|\p{L}\p{N}]))?/u);
      if (!sign) return false;
      const [, back, stroke] = sign;
      let forth: string | undefined = sign[3];
      let label = "";
      if (!forth && /^(?:--|==|-\.+)$/.test(stroke)) { // "A -- the words --> B"
        take(/^\s*/);
        const said = take(/^("[^"]*"\s*(?=--|==|\.+-)|[^]*?)(-{2,}|={2,}|(?<!\.)\.+-)([>xo])?/);
        if (!said) return false;
        label = words(said[1]);
        forth = said[3];
      }
      const named = take(/^\s*\|("[^"]*"|[^|]*)\|/);
      if (named) label = words(named[1]);
      const to = boxes();
      if (!to) return false;
      if (from.length * to.length > MOST.links) return false;
      if (stroke[0] !== "~") for (const a of from) for (const b of to) {
        links.push({ from: a, to: b, ...(label && { label }), ...(stroke[1] === "." && { dashed: true }), ...(back && forth ? { arrow: "both" as const } : !forth && { arrow: "none" as const }) });
      }
      from = to;
    }
    return true;
  };

  for (const line of rest) {
    if (/^(?:classDef|class|style|linkStyle|click|direction|accDescr)\b/.test(line) || /^[\w-]+@\{[^}]*\b(?:animate|animation|curve)\b/.test(line)) continue;
    const name = /^accTitle\s*:\s*(.+)$/.exec(line);
    if (name) { title = name[1]; continue; }
    if (line === "end") { if (inside.pop() === undefined) return undefined; continue; }
    const group = /^subgraph\b\s*(?:([^\s["]+)\s*\[([^]*)\]|([^]*))$/.exec(line);
    if (group) {
      const label = words(group[2] ?? group[3] ?? "");
      const id = group[1] ?? (label || `group ${groups.size + 1}`);
      groups.set(id, { id, label, ...(inside.length && { group: inside[inside.length - 1] }) });
      inside.push(id);
      continue;
    }
    if (!read(line)) return undefined;
    if (nodes.size > MOST.nodes || links.length > MOST.links || groups.size > MOST.nodes) return undefined;
  }
  for (const id of groups.keys()) nodes.delete(id); // a line can lead to a whole group by its id
  if (!nodes.size) return undefined;
  return { ...(directions[head[1]] && { direction: directions[head[1]] }), nodes: [...nodes.values()], links, groups: [...groups.values()], ...(title && { title: words(title) }) };
}

/* ---------- Places ---------- */

export interface Size { width: number; height: number }
export interface Place extends Size { x: number; y: number }
interface Point { x: number; y: number }
export interface GraphPlaces extends Size {
  nodes: Map<string, Place>;
  groups: Map<string, Place>;
  /** For each line that can be drawn: its path, its arrowheads, and the corner where its words start. */
  links: Array<{ index: number; path: string; heads: string[]; label?: Point }>;
}

const ranks = { down: "TB", up: "BT", right: "LR", left: "RL" } as const;
/** Room a line back to its own box takes beside it. */
const LOOP = 26;
const HEAD = { length: 8, half: 4.5 };
const short = (n: number) => Math.round(n * 10) / 10;

/** The points of a soft curve along the points of a route (a uniform cubic B-spline, from the first point to the last). */
function curve(route: Point[]): Point[] {
  if (route.length < 3) return route;
  const p = [route[0], route[0], ...route, route[route.length - 1], route[route.length - 1]];
  const out: Point[] = [];
  for (let i = 0; i + 3 < p.length; i++) for (let step = 0; step < 12; step++) {
    const t = step / 12;
    const w = [(1 - t) ** 3 / 6, (3 * t ** 3 - 6 * t ** 2 + 4) / 6, (-3 * t ** 3 + 3 * t ** 2 + 3 * t + 1) / 6, t ** 3 / 6];
    out.push({ x: w.reduce((sum, k, n) => sum + k * p[i + n].x, 0), y: w.reduce((sum, k, n) => sum + k * p[i + n].y, 0) });
  }
  return [...out, route[route.length - 1]];
}

const within = (p: Point, r: Place) => p.x > r.x && p.x < r.x + r.width && p.y > r.y && p.y < r.y + r.height;
/** The share of the way from a point outside a box to one inside it at which the edge of the box is crossed. */
function crossing(out: Point, inn: Point, r: Place): Point {
  let [a, b] = [0, 1];
  for (let i = 0; i < 12; i++) { const m = (a + b) / 2; if (within({ x: out.x + (inn.x - out.x) * m, y: out.y + (inn.y - out.y) * m }, r)) b = m; else a = m; }
  return { x: out.x + (inn.x - out.x) * a, y: out.y + (inn.y - out.y) * a };
}
/** The pieces of a line that are outside a box. */
function outside(line: Point[], r: Place): Point[][] {
  const pieces: Point[][] = [];
  let piece: Point[] = [];
  line.forEach((p, i) => {
    const before = line[i - 1];
    const inn = within(p, r);
    if (before && within(before, r) !== inn) {
      const edge = inn ? crossing(before, p, r) : crossing(p, before, r);
      if (inn) { pieces.push([...piece, edge]); piece = []; } else piece = [edge];
    }
    if (!inn) piece.push(p);
  });
  if (piece.length > 1) pieces.push(piece);
  return pieces;
}

/** An arrowhead with its tip at the end of a line. */
function head(line: Point[]): string {
  const tip = line[line.length - 1];
  const tail = [...line].reverse().find((p) => Math.hypot(tip.x - p.x, tip.y - p.y) >= HEAD.length) ?? line[0];
  const length = Math.hypot(tip.x - tail.x, tip.y - tail.y) || 1;
  const [x, y] = [(tip.x - tail.x) / length, (tip.y - tail.y) / length];
  const corner = (side: number) => `${short(tip.x - x * HEAD.length - y * HEAD.half * side)} ${short(tip.y - y * HEAD.length + x * HEAD.half * side)}`;
  return `M${corner(1)}L${short(tip.x)} ${short(tip.y)}L${corner(-1)}`;
}

/** Where everything goes, from the sizes that the words turned out to have. `gap` is the room between boxes beside each other. */
export function placeGraph(direction: GraphDirection, gap: number, nodes: readonly GraphNode[], links: readonly GraphLink[], groups: readonly GraphGroup[], size: { node: (id: string) => Size; link: (index: number) => Size | undefined; group: (id: string) => Size | undefined }): GraphPlaces {
  /* The name of a group needs room above it. When the lines lead sideways, what is above is the box beside it. */
  const sideways = direction === "right" || direction === "left";
  const names = sideways ? Math.max(0, ...groups.map((group) => size.group(group.id)?.height ?? 0)) : 0;
  const g = new Graph({ multigraph: true, compound: true });
  g.setGraph({ rankdir: ranks[direction], nodesep: gap + names, ranksep: 44, edgesep: Math.min(16, gap) });
  g.setDefaultEdgeLabel(() => ({}));
  for (const node of nodes) g.setNode(node.id, { ...size.node(node.id) });

  /* Groups that hold something, and what is in them, also through a group inside. A group in itself is left out of the other. */
  const parent = new Map(groups.map((group) => [group.id, group.group]));
  const chain = (id: string | undefined) => { const all: string[] = []; for (let at = id; at !== undefined && parent.has(at) && !all.includes(at); at = parent.get(at)) all.push(at); return all; };
  const members = new Map<string, string[]>();
  for (const node of nodes) for (const id of chain(node.group)) members.set(id, [...(members.get(id) ?? []), node.id]);
  const key = (id: string) => `group:${id}`;
  for (const id of members.keys()) g.setNode(key(id), {});
  for (const id of members.keys()) { const up = chain(id)[1]; if (up !== undefined && !chain(up).includes(id)) g.setParent(key(id), key(up)); }
  for (const node of nodes) if (node.group !== undefined && members.has(node.group)) g.setParent(node.id, key(node.group));

  const known = new Set(nodes.map((node) => node.id));
  /* A line to a group is laid to a box in it and cut off where the group begins. */
  const end = (id: string, last: boolean) => { if (known.has(id)) return id; const all = members.get(id); return all?.[last ? all.length - 1 : 0]; };
  /* From the last to the first: that keeps boxes that are equal otherwise in the order they were given. */
  [...links.entries()].reverse().forEach(([i, link]) => {
    const [from, to] = [end(link.from, true), end(link.to, false)];
    if (from !== undefined && to !== undefined) {
      const label = size.link(i) ?? { width: 0, height: 0 };
      g.setEdge(from, to, from === to ? (sideways ? { width: label.width, height: LOOP + label.height } : { width: LOOP + label.width, height: label.height }) : { ...label, labelpos: "c" }, String(i));
    }
  });
  layout(g);

  const place = (id: string): Place => { const n = g.node(id) as Place; return { x: n.x - n.width / 2, y: n.y - n.height / 2, width: n.width, height: n.height }; };
  const boxes = new Map(nodes.map((node) => [node.id, place(node.id)]));
  /* The name of a group stands above what is in it, so its frame grows upwards, and with it the frame around that. */
  const areas = new Map([...members.keys()].map((id) => [id, place(key(id))]));
  const titles = new Map<string, Place>();
  for (const id of [...members.keys()].sort((a, b) => chain(b).length - chain(a).length)) {
    const area = areas.get(id)!, title = size.group(id);
    const top = Math.min(area.y, ...[...members.keys()].filter((other) => chain(other)[1] === id).map((other) => areas.get(other)!.y - 8)) - (title?.height ?? 0) + (title ? 8 : 0);
    areas.set(id, { ...area, y: top, width: Math.max(area.width, title?.width ?? 0), height: area.y + area.height - top });
    if (title) titles.set(id, { x: area.x, y: top, ...title });
  }
  const lines = g.edges().map((edge) => {
    const index = Number(edge.name);
    const link = links[index];
    const label = g.edge(edge) as Place & { points: Point[] };
    const words = size.link(index);
    if (edge.v === edge.w) {
      const own = boxes.get(edge.v)!;
      /* Beside the box, or under it when the lines lead sideways: where no other line starts. */
      const [x, y] = sideways ? [own.x + own.width / 2, own.y + own.height] : [own.x + own.width, own.y + own.height / 2];
      const loop = curve([[0, -7], [14, -12], [LOOP, 0], [14, 12], [0, 7]].map(([out, along]) => (sideways ? { x: x + along, y: y + out } : { x: x + out, y: y + along })));
      return { index, pieces: [loop], ends: loop, ...(words && { label: sideways ? { x: x - words.width / 2, y: y + LOOP } : { x: x + LOOP, y: y - words.height / 2 } }) };
    }
    let line = curve(label.points);
    const [out, into] = [areas.get(link.from), areas.get(link.to)];
    if (out && !within(line[line.length - 1], out)) line = outside(line, out).pop() ?? line;
    if (into && !within(line[0], into)) line = outside(line, into)[0] ?? line;
    let pieces = [line];
    /* A line stops where words stand: its own, and the name of a group it passes. */
    const spots = [...titles.values()];
    if (words) spots.push({ x: label.x - words.width / 2 - 4, y: label.y - words.height / 2 - 2, width: words.width + 8, height: words.height + 4 });
    for (const spot of spots) pieces = pieces.flatMap((piece) => outside(piece, spot));
    return { index, pieces, ends: line, ...(words && { label: { x: label.x - words.width / 2, y: label.y - words.height / 2 } }) };
  });

  /* Everything moves so that the drawing starts at 0, 0. */
  const all = [...boxes.values(), ...areas.values(), ...lines.flatMap(({ index, label }) => (label ? [{ ...label, ...size.link(index)! }] : []))];
  const dots = lines.flatMap((line) => line.pieces.flat());
  const left = Math.min(...all.map((r) => r.x), ...dots.map((p) => p.x)), top = Math.min(...all.map((r) => r.y), ...dots.map((p) => p.y));
  const move = <P extends Point>(p: P): P => ({ ...p, x: short(p.x - left), y: short(p.y - top) });
  const moved = (places: Map<string, Place>) => new Map([...places].map(([id, r]) => [id, move(r)]));
  return {
    width: Math.ceil(Math.max(...all.map((r) => r.x + r.width), ...dots.map((p) => p.x)) - left), height: Math.ceil(Math.max(...all.map((r) => r.y + r.height), ...dots.map((p) => p.y)) - top),
    nodes: moved(boxes), groups: moved(areas),
    links: lines.map(({ index, pieces, ends, label }) => {
      const way = ends.map(move), { arrow = "end" } = links[index];
      return {
        index, path: pieces.map((piece) => `M${piece.map(move).map((p) => `${p.x} ${p.y}`).join("L")}`).join(""),
        heads: arrow === "none" ? [] : arrow === "both" ? [head(way), head([...way].reverse())] : [head(way)],
        ...(label && { label: move(label) }),
      };
    }),
  };
}
