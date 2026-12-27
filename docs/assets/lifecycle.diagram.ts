import { AGENTS, DATA, MESSAGING, SOURCE, INK, box, boxWidth, line, loop, step, svg, text, zone } from "./kit/diagram.ts";
type C = [string, string];
const bw = (c: C) => boxWidth(c[0], c[1]);
const bx = (x: number, cy: number, w: number, hue: typeof INK, c: C) => box(x, cy - 28, w, hue, c[0], c[1]);
// A resource is created Live, soft-deleted, and either undeleted or purged at expire_time.
const Lv: C = ["Live", ""], Dl: C = ["Deleted", "still addressable by Get"];
const cy = 90, xl = 150, wl = 110, xd = xl + wl + 190, wd = bw(Dl), xe = xd + wd + 230;
export default svg(xe + 60, 190,
  "A resource is created Live and can be updated; Delete soft-deletes it, Undelete brings it back, and it is purged when expire_time is reached.",
  text(46, cy + 4, "start", "label") + line(70, cy, xl - 2, cy, "Create", { labelX: 110 }) +
  bx(xl, cy, wl, INK, Lv) + loop(xl + 25, xl + wl - 25, cy + 28, 40, "Update") +
  line(xl + wl, cy - 12, xd - 2, cy - 12, "Delete") + line(xd, cy + 12, xl + wl + 2, cy + 12, "Undelete", { labelY: cy + 32 }) +
  bx(xd, cy, wd, INK, Dl) + text(xd, cy + 52, "hidden from List unless show_deleted", "note", "start") +
  line(xd + wd, cy, xe - 2, cy, "expire_time reached") + text(xe + 24, cy + 4, "end", "label"));
