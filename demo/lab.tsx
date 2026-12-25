/**
 * The device lab: a development tool, not part of the package. It shows a demo as the whole screen, or at every size
 * Advisense supports beside each other. Its options are a sheet, opened from a button in the demo's own top bar, or in
 * the lab's when all sizes are shown. The styles of the drawn devices are in lab.html.
 */
import * as React from "react";
import { createRoot } from "react-dom/client";
import {
  AppShell, Button, DialogBody, DialogHeader, Field, Select, SelectContent, SelectItem, SelectTrigger, Sheet, SheetContent, SheetTitle, Slider, ToggleGroup, ToggleGroupItem,
} from "@advisense/ui";
import { LAB_FRAME, LAB_OPTIONS } from "./lab-button";

interface Demo { name: string; title: string; style?: string; routes: [label: string, hash: string][] }
/** Filled in by scripts/demo.mjs. */
declare const DEMOS: Demo[];

// CSS pixel sizes of real devices in each form factor. A foldable is one continuous screen, folded or open.
// iPhone Duo sizes are its panel pixels divided by 3 (Apple has not published point sizes we could verify).
const devices = [
  { name: "Phone", note: "iPhone 15", w: 393, h: 852 },
  { name: "Phone, sideways", note: "iPhone 15 landscape", w: 852, h: 393 },
  { name: "Tall foldable, folded", note: "Galaxy Z Fold6 cover", w: 323, h: 792 },
  { name: "Tall foldable, open", note: "Galaxy Z Fold6 inner", w: 619, h: 720 },
  { name: "Passport foldable, folded", note: "iPhone Duo cover", w: 466, h: 678 },
  { name: "Passport foldable, open", note: "iPhone Duo inner", w: 890, h: 626 },
  { name: "Tablet, portrait", note: "iPad Air", w: 820, h: 1180 },
  { name: "Tablet, landscape", note: "iPad Air", w: 1180, h: 820 },
  { name: "Laptop", note: "13–14 inch", w: 1440, h: 900, screen: true },
  { name: "Desktop", note: "27 inch, 1080p scaled", w: 1920, h: 1080, screen: true },
];
const sizeClass = (w: number, h: number) => (h <= 480 ? "short · " : "") + (w < 600 ? "compact" : w < 840 ? "medium" : w < 1200 ? "expanded" : w < 1600 ? "large" : "xlarge");

/** A theme or look on a page. Without a theme it follows the device. */
function dress(page: HTMLElement, theme: string, look: string) {
  if (theme === "device") page.removeAttribute("data-adv-theme"); else page.setAttribute("data-adv-theme", theme);
  if (look === "public") page.setAttribute("data-adv-style", look); else page.removeAttribute("data-adv-style");
}

interface FrameProps { demo: Demo; route: string; onRoute: (hash: string) => void; theme: string; look: string }

/** A demo in a frame. Options reach it without loading it again, and it says where the person goes in it. */
function DemoFrame({ demo, route, onRoute, theme, look, ...frame }: FrameProps & React.ComponentProps<"iframe">) {
  const ref = React.useRef<HTMLIFrameElement>(null);
  const [first] = React.useState(route);
  const [loaded, setLoaded] = React.useState(0);
  React.useEffect(() => { if (loaded) dress(ref.current!.contentDocument!.documentElement, theme, look); }, [loaded, theme, look]);
  React.useEffect(() => {
    const page = loaded ? ref.current!.contentWindow! : undefined;
    // The whole address: a bare "#/work" would be read from the lab's own page and load the lab in its own frame.
    if (page && (page.location.hash || "#") !== route) page.location.replace(page.location.href.split("#")[0] + route);
  }, [loaded, route]);
  /* The listener goes away with the page it is on. A frame that is taken down can't be reached any more, so there is nothing to undo. */
  const ready = () => {
    const page = ref.current!.contentWindow!;
    page.addEventListener("hashchange", () => onRoute(page.location.hash || "#"));
    setLoaded((n) => n + 1);
  };
  return <iframe ref={ref} src={`${demo.name}.html${first}`} onLoad={ready} {...frame} />;
}

/** Every device, at the chosen zoom or as large as fits beside the edges of a narrow window. */
function Devices({ zoom, ...frame }: FrameProps & { zoom: number }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [room, setRoom] = React.useState(0);
  React.useLayoutEffect(() => {
    const size = new ResizeObserver(([entry]) => setRoom(entry.contentRect.width));
    size.observe(ref.current!);
    return () => size.disconnect();
  }, []);
  return (
    <div className="devices" ref={ref}>
      {room > 0 && devices.map((d) => {
        const scale = Math.min(zoom, (room - 16) / d.w);
        return (
          <figure key={d.name}>
            <figcaption>{d.name} <span>{d.note} · {d.w}×{d.h} · {sizeClass(d.w, d.h)}</span> <a href={`${frame.demo.name}.html${frame.route}`} target="_blank" rel="noopener">open</a></figcaption>
            <div className={d.screen ? "device screen" : "device"} style={{ width: Math.round(d.w * scale), height: Math.round(d.h * scale) }}>
              <DemoFrame {...frame} title={`${frame.demo.title} at ${d.name}`} width={d.w} height={d.h} style={{ transform: `scale(${scale})` }} />
            </div>
          </figure>
        );
      })}
    </div>
  );
}

function Choice({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: [value: string, label: string][] }) {
  return (
    <Field label={label}>
      <ToggleGroup aria-label={label} value={[value]} onValueChange={([next]) => onChange(next)}>
        {options.map(([id, name]) => <ToggleGroupItem key={id} value={id}>{name}</ToggleGroupItem>)}
      </ToggleGroup>
    </Field>
  );
}

/** Another app brings other pages: the Select then lets go of its value with a null, which is not a choice. */
function Pick({ label, value, onChange, options }: { label: string; value: string | null; onChange: (value: string) => void; options: { value: string; label: string }[] }) {
  return (
    <Field label={label}>
      <Select items={options} value={value} onValueChange={(next) => { if (next !== null) onChange(next); }}>
        <SelectTrigger placeholder="Another page" />
        <SelectContent>{options.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
      </Select>
    </Field>
  );
}

/** Too small to lay devices beside each other: a phone, held either way. */
const small = matchMedia("(max-width: 599px), (max-height: 480px)");

function Lab() {
  const [demo, setDemo] = React.useState(DEMOS[0]);
  const [route, setRoute] = React.useState(demo.routes[0][1]);
  const [look, setLook] = React.useState(demo.style ?? "app");
  const [theme, setTheme] = React.useState("device");
  const [show, setShow] = React.useState(small.matches ? "this" : "all");
  const [zoom, setZoom] = React.useState(0.5);
  const [open, setOpen] = React.useState(false);

  // The lab wears the theme too, but always the app look.
  React.useLayoutEffect(() => dress(document.documentElement, theme, "app"), [theme]);
  React.useEffect(() => {
    const on = (e: MessageEvent) => { if (e.data === LAB_OPTIONS) setOpen(true); };
    window.addEventListener("message", on);
    return () => window.removeEventListener("message", on);
  }, []);

  const frame = { demo, route, onRoute: setRoute, theme, look };
  return (
    <>
      {show === "this"
        ? <DemoFrame key={demo.name} {...frame} name={LAB_FRAME} className="whole" title={demo.title} />
        : (
          <AppShell title="Device lab" homeHref="#" actions={<Button variant="ghost" icon="tune" aria-label="Lab options" onClick={() => setOpen(true)} />}>
            <Devices key={demo.name} {...frame} zoom={zoom} />
          </AppShell>
        )}
      <Sheet side={small.matches ? "bottom" : "right"} open={open} onOpenChange={setOpen}>
        <SheetContent>
          <DialogHeader><SheetTitle>Lab options</SheetTitle></DialogHeader>
          <DialogBody>
            <Pick label="App" value={demo.name} options={DEMOS.map((d) => ({ value: d.name, label: d.title }))}
              onChange={(name) => { const next = DEMOS.find((d) => d.name === name)!; setDemo(next); setRoute(next.routes[0][1]); setLook(next.style ?? "app"); }} />
            {demo.routes.length > 1 && <Pick label="Page" value={demo.routes.find(([, hash]) => hash === route)?.[1] ?? null} options={demo.routes.map(([label, value]) => ({ value, label }))} onChange={setRoute} />}
            <Choice label="Show" value={show} onChange={setShow} options={[["this", "This screen"], ["all", "All sizes"]]} />
            <Choice label="Theme" value={theme} onChange={setTheme} options={[["device", "Device"], ["light", "Light"], ["dark", "Dark"]]} />
            <Choice label="Look" value={look} onChange={setLook} options={[["app", "App"], ["public", "Public"]]} />
            {show === "all" && !small.matches && <Slider label="Zoom" min={0.3} max={1} step={0.05} format={{ style: "percent" }} value={zoom} onValueChange={(v) => setZoom(v as number)} />}
          </DialogBody>
        </SheetContent>
      </Sheet>
    </>
  );
}

createRoot(document.getElementById("root")!).render(<Lab />);
