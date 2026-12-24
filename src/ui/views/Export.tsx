import { useMemo, useRef, useState } from 'react';
import { plural, slugify } from '../../domain/util';
import { layoutGenealogy, type Orientation } from '../../analysis/genealogy';
import { toBibtex, toRis } from '../../export/bibliography';
import { foundationsCsv, tracesCsv, casesCsv, connectionsCsv, findingsCsv, claimsCsv, controversiesCsv, controversyMarkdown, DEFAULT_REPORT, graphJson, graphMl, markdownReport, relationsCsv, sourcesCsv, timelineCsv, type ReportOptions } from '../../export/reports';
import { PERIODS } from '../../egyptology/corpus';
import { reportHtml } from '../../export/html';
import { saveFile, standaloneSvg, svgToPng } from '../../export/download';
import { makeBackup } from '../../storage/backup';
import { useData, useMessages, useStore } from '../state';
import { Button, PageHeader, Section, Switch, useCopy } from '../components/basics';
import { GraphContent } from '../components/GraphSvg';

interface Item { key: string; title: string; text: string; formats: { label: string; ext: string; mime: string; make: () => string }[]; disabled?: boolean }

export function Export() {
  const data = useData();
  const store = useStore();
  const { notify, fail } = useMessages();
  const [copied, copy] = useCopy();
  const [report, setReport] = useState<ReportOptions>(DEFAULT_REPORT);
  const [orientation, setOrientation] = useState<Orientation>('across');
  const svg = useRef<SVGSVGElement>(null);
  const name = slugify(data.project.title);
  const save = (label: string, ext: string, content: string | Blob, mime: string) => { saveFile(`${name}-${label}.${ext}`, content, mime).then((message) => notify(message), fail); };
  const nothing = !data.claims.length;

  const items: Item[] = [
    { key: 'claims', title: 'Claims', text: 'Every claim with quotation, citation, page or locator, period, evidence and status.', disabled: nothing, formats: [{ label: 'CSV', ext: 'csv', mime: 'text/csv', make: () => claimsCsv(data) }] },
    { key: 'bibliography', title: 'Bibliography', text: 'All publications in the library, for a reference manager.', disabled: !data.publications.length, formats: [{ label: 'BibTeX', ext: 'bib', mime: 'application/x-bibtex', make: () => toBibtex(data.publications) }, { label: 'RIS', ext: 'ris', mime: 'application/x-research-info-systems', make: () => toRis(data.publications) }] },
    { key: 'timeline', title: 'Timeline', text: 'Claims in order of date, with the period each one discusses.', disabled: nothing, formats: [{ label: 'CSV', ext: 'csv', mime: 'text/csv', make: () => timelineCsv(data) }] },
    { key: 'controversies', title: 'Controversies', text: 'Positions, proponents, evidence, counterarguments and unresolved issues.', disabled: !data.controversies.length, formats: [{ label: 'Markdown', ext: 'md', mime: 'text/markdown', make: () => data.controversies.map((c) => controversyMarkdown(c, data, 2)).join('\n') }, { label: 'CSV', ext: 'csv', mime: 'text/csv', make: () => controversiesCsv(data) }] },
    { key: 'relations', title: 'Relations', text: 'The genealogy as data, with basis, rationale and evidence for every link. GraphML opens in Gephi and yEd.', disabled: !data.relations.length, formats: [{ label: 'CSV', ext: 'csv', mime: 'text/csv', make: () => relationsCsv(data) }, { label: 'GraphML', ext: 'graphml', mime: 'application/xml', make: () => graphMl(data) }, { label: 'JSON', ext: 'json', mime: 'application/json', make: () => graphJson(data) }] },
    ...(data.ancientSources.length ? [{ key: 'primary-sources', title: 'Primary sources', text: 'Every passage with its signs, transliterations, translations and disputed places.', formats: [{ label: 'CSV', ext: 'csv', mime: 'text/csv', make: () => sourcesCsv(data) }] }] : []),
    ...(data.cases.length ? [{ key: 'cases', title: 'Case studies', text: 'Every piece of evidence with the recorded judgement and yours, answer by answer.', formats: [{ label: 'CSV', ext: 'csv', mime: 'text/csv', make: () => casesCsv(data) }] }, { key: 'traces', title: 'Traced conclusions', text: 'Every answer followed step by step down to passages, pages and searches.', formats: [{ label: 'CSV', ext: 'csv', mime: 'text/csv', make: () => tracesCsv(data) }] }] : []),
    ...(data.foundations.length ? [{ key: 'foundations', title: 'Foundations', text: 'What several arguments take for granted, and everything that rests on it.', formats: [{ label: 'CSV', ext: 'csv', mime: 'text/csv', make: () => foundationsCsv(data) }] }] : []),
    ...(data.connections.length ? [{ key: 'connections', title: 'Connections', text: 'Ties between names, sources and ideas, with the grounds for each and what speaks against it.', formats: [{ label: 'CSV', ext: 'csv', mime: 'text/csv', make: () => connectionsCsv(data) }] }] : []),
    ...(data.findings.some((f) => f.queries.length) ? [{ key: 'corpus-findings', title: 'Corpus findings', text: 'Numbers of texts by period for every search that is kept.', formats: [{ label: 'CSV', ext: 'csv', mime: 'text/csv', make: () => findingsCsv(data, PERIODS) }] }] : []),
  ];

  const layout = useMemo(() => layoutGenealogy(data, new Set(data.relations.flatMap((r) => [r.from, r.to])), data.relations, orientation), [data, orientation]);
  const M = 32;
  const image = () => standaloneSvg(svg.current!, [-M, -M, layout.width + M * 2, layout.height + M * 2], '#ffffff');
  const png = async () => { try { save('genealogy', 'png', await svgToPng(image(), layout.width + M * 2, layout.height + M * 2), 'image/png'); } catch (e) { fail(e); } };
  const backup = async () => { try { return JSON.stringify(makeBackup(data, await store.sourceTexts(data.project.id)), null, 1); } catch (e) { fail(e); return null; } };
  const md = () => markdownReport(data, report);
  const options: [keyof ReportOptions, string][] = [['questions', 'Research questions'], ['claims', 'Claims'], ...(data.cases.length ? [['cases', 'Case studies'] as [keyof ReportOptions, string]] : []), ...(data.connections.length ? [['connections', 'Connections'] as [keyof ReportOptions, string]] : []), ...(data.tables.length ? [['tables', 'Comparisons'] as [keyof ReportOptions, string]] : []), ...(data.findings.length ? [['findings', 'Corpus findings'] as [keyof ReportOptions, string]] : []), ...(data.ancientSources.length ? [['sources', 'Primary sources'] as [keyof ReportOptions, string]] : []), ...(data.names.length ? [['names', 'Names'] as [keyof ReportOptions, string]] : []), ['relations', 'Relations'], ['controversies', 'Controversies'], ['concepts', 'Concepts compared'], ['gaps', 'Gaps under pursuit'], ['notes', 'Notes'], ['bibliography', 'Bibliography']];

  return (
    <div className="view">
      <PageHeader title="Export" lead="Citations, locators and verification status go with every export." />
      <Section title="Report">
        <p>A structured document of the project, for reading, editing or printing.</p>
        <fieldset className="checks checks-row"><legend className="sr">Sections to include</legend>{options.map(([k, l]) => <label key={k} className="check"><input type="checkbox" checked={report[k]} onChange={(e) => setReport({ ...report, [k]: e.target.checked })} /> {l}</label>)}</fieldset>
        <label className="check"><input type="checkbox" checked={report.onlyVerified} onChange={(e) => setReport({ ...report, onlyVerified: e.target.checked })} /> Include only manually verified claims ({data.claims.filter((c) => c.status === 'verified').length} of {data.claims.length})</label>
        <p className="actions actions-start"><Button kind="primary" onClick={() => save('report', 'md', md(), 'text/markdown')}>Download Markdown</Button><Button onClick={() => save('report', 'html', reportHtml(md(), data.project.title), 'text/html')}>Download HTML</Button><Button onClick={() => void copy('report', md())}>{copied === 'report' ? 'Copied' : 'Copy Markdown'}</Button></p>
        <p className="hint">The HTML version prints cleanly and opens in Word.</p>
      </Section>
      <Section title="Tables and data">
        <ul className="exports">{items.map((it) => <li key={it.key}><div><h3>{it.title}</h3><p className="hint">{it.text}</p></div><div className="export-formats">{it.formats.map((f) => <div key={f.label}><Button small disabled={it.disabled} onClick={() => save(it.key, f.ext, f.make(), f.mime)} aria-label={`Download ${it.title} as ${f.label}`}>{f.label}</Button><Button kind="quiet" disabled={it.disabled} aria-label={`Copy ${it.title} as ${f.label}`} onClick={() => void copy(it.key + f.ext, f.make())}>{copied === it.key + f.ext ? 'Copied' : 'Copy'}</Button></div>)}</div></li>)}</ul>
      </Section>
      <Section title="Genealogy graph">
        {data.relations.length ? <>
          <p className="hint">{plural(layout.nodes.length, 'claim')} and {plural(layout.edges.length, 'relation')}. Solid lines are documented, broken lines inferred.</p>
          <div className="graph-preview"><svg ref={svg} viewBox={`${-M} ${-M} ${layout.width + M * 2} ${layout.height + M * 2}`} role="img" aria-label="Preview of the genealogy graph"><GraphContent layout={layout} /></svg></div>
          <div className="actions actions-start"><Switch label="Direction of time" value={orientation} onChange={setOrientation} options={[{ value: 'across', label: 'Across' }, { value: 'down', label: 'Down' }]} /><Button onClick={() => save('genealogy', 'svg', image(), 'image/svg+xml')}>Download SVG</Button><Button onClick={() => void png()}>Download PNG</Button></div>
        </> : <p className="dim">There are no relations to draw yet.</p>}
      </Section>
      <Section title="Whole project">
        <p>One JSON file with everything, including the extracted source texts. Use it as a backup or to move to another computer. It can be restored under Projects.</p>
        <p className="actions actions-start"><Button onClick={() => void backup().then((t) => { if (t) save('project', 'json', t, 'application/json'); })}>Download project file</Button><Button kind="quiet" onClick={() => void backup().then((t) => { if (t) void copy('backup', t); })}>{copied === 'backup' ? 'Copied' : 'Copy'}</Button></p>
        <p className="hint">Original PDF files and API keys are not included.</p>
      </Section>
      <p className="hint">If a download does not start, the page may be running inside a viewer that blocks downloads. Use Copy, or open the standalone file in a browser.</p>
    </div>
  );
}
