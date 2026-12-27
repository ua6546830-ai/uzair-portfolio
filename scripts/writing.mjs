// Articles: each file in content/writing is a page at /writing/NAME. The first lines are its details, then plain Markdown.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
const inline = (s, h) => h(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\*(.+?)\*/g, "<em>$1</em>").replace(/`(.+?)`/g, "<code>$1</code>")
  .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, t, u) => `<a href="${u}"${u.startsWith("http") ? ' rel="noopener"' : ""}>${t}</a>`);
const cells = (l) => l.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
export const slugOf = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export function markdown(text, h) {
  return text.trim().split(/\n\s*\n/).map((b) => {
    const L = b.split("\n"), li = (re) => L.map((l) => `<li>${inline(l.replace(re, ""), h)}</li>`).join("");
    if (b.startsWith("## ")) return `<h2 id="${slugOf(b.slice(3))}">${inline(b.slice(3), h)}</h2>`;
    if (/^- /.test(b)) return `<ul>${li(/^- /)}</ul>`;
    if (/^\d+\. /.test(b)) return `<ol>${li(/^\d+\. /)}</ol>`;
    const im = b.match(/^!\[(.+?)\]\((\S+) (\d+)x(\d+)\)$/); if (im) return `<figure><img src="${im[2]}" alt="${h(im[1])}" width="${im[3]}" height="${im[4]}" loading="lazy"></figure>`;
    if (b.startsWith("|")) { const [top, , ...rows] = L.map(cells); return `<table><thead><tr>${top.map((c) => `<th scope="col">${inline(c, h)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => `<td data-l="${h(top[i])}">${inline(c, h)}</td>`).join("")}</tr>`).join("")}</tbody></table>`; }
    return `<p>${inline(L.join(" "), h)}</p>`;
  }).join("\n");
}
export function articles(dir) {
  return readdirSync(dir).filter((f) => f.endsWith(".md")).map((f) => {
    const [top, ...rest] = readFileSync(join(dir, f), "utf8").split("\n\n"), a = { slug: f.slice(0, -3), body: rest.join("\n\n") };
    for (const l of top.split("\n")) { const i = l.indexOf(": "); a[l.slice(0, i)] = l.slice(i + 2).trim(); }
    for (const k of ["title", "search", "short", "topic", "date", "links"]) if (!a[k]) throw new Error(`content/writing/${f}: "${k}" is missing`);
    a.links = a.links.split(" | "); a.words = a.body.split(/\s+/).length;
    return a;
  }).sort((a, b) => (b.slug === "proof") - (a.slug === "proof") || a.title.localeCompare(b.title));
}
