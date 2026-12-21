/** Converts the Markdown written by markdownReport into one printable HTML page. */
const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const inline = (s: string): string => esc(s)
  .replace(/&lt;br&gt;/g, '<br>')
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\*([^*]+)\*/g, '<em>$1</em>')
  .replace(/https?:\/\/[^\s<)]+[^\s<).,;]/g, (u) => `<a href="${u}">${u}</a>`);
const cells = (line: string): string[] => line.replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'));

export function reportHtml(markdown: string, title: string): string {
  const out: string[] = [];
  const lines = markdown.split('\n');
  let i = 0;
  const take = (test: RegExp): string[] => { const got: string[] = []; while (i < lines.length && test.test(lines[i]!)) got.push(lines[i++]!); return got; };
  while (i < lines.length) {
    const l = lines[i]!;
    const h = /^(#{1,6}) (.*)$/.exec(l);
    if (!l.trim()) i++;
    else if (h) { out.push(`<h${h[1]!.length}>${inline(h[2]!)}</h${h[1]!.length}>`); i++; }
    else if (/^>/.test(l)) out.push(`<blockquote>${take(/^>/).map((x) => x.replace(/^> ?/, '')).join('\n').split(/\n\s*\n/).map((p) => `<p>${inline(p)}</p>`).join('')}</blockquote>`);
    else if (/^\|/.test(l)) { const [head, , ...rows] = take(/^\|/); out.push(`<table><thead><tr>${cells(head!).map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${cells(r).map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`); }
    else if (/^- /.test(l)) out.push(`<ul>${take(/^- /).map((x) => `<li>${inline(x.slice(2))}</li>`).join('')}</ul>`);
    else if (/^\d+\. /.test(l)) out.push(`<ol>${take(/^\d+\. /).map((x) => `<li>${inline(x.replace(/^\d+\. /, ''))}</li>`).join('')}</ol>`);
    else out.push(`<p>${inline(take(/^(?![#>|]|- |\d+\. )\S/).join(' ') || lines[i++]!)}</p>`);
  }
  return `<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)}</title><style>
body{font:16px/1.55 Georgia,"Times New Roman",serif;color:#15181a;background:#fff;max-width:46rem;margin:3rem auto;padding:0 1.25rem}
h1,h2,h3,h4,h5,h6{font-family:"Helvetica Neue",Arial,sans-serif;line-height:1.25;break-after:avoid}h1{font-size:1.7rem}h2{font-size:1.25rem;border-top:1px solid #ccc;padding-top:1rem;margin-top:2.5rem}h3{font-size:1.02rem;margin-top:1.8rem}
blockquote{margin:1rem 0 1rem 1.5rem}blockquote p{margin:.4rem 0}table{border-collapse:collapse;width:100%;font-size:.86rem;break-inside:auto}th,td{border-top:1px solid #ccc;text-align:left;vertical-align:top;padding:.45rem .8rem .45rem 0}li{margin:.25rem 0}a{color:inherit;overflow-wrap:anywhere}@media print{body{margin:0;max-width:none;font-size:11pt}}
</style></head><body>\n${out.join('\n')}\n</body></html>\n`;
}
