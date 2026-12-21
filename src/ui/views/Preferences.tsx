import { useEffect, useState } from 'react';
import { PROVIDER_DEFAULTS, requestJson, type ProviderId } from '../../ai/providers';
import { useApp, usePreferences, type Theme } from '../state';
import { Button, Field, PageHeader, Section, Switch } from '../components/basics';

export function Preferences() {
  const { prefs, save, aiKey, setKey, aiReady } = usePreferences();
  const { persistent } = useApp();
  const [key, setLocal] = useState(aiKey);
  useEffect(() => setLocal(aiKey), [aiKey]);
  const [test, setTest] = useState('');
  const { ai } = prefs;
  const choose = (provider: ProviderId) => save({ ai: provider === 'none' ? { provider, model: '', baseUrl: '' } : { provider, ...PROVIDER_DEFAULTS[provider] } });
  const check = async () => {
    setTest('Testing…');
    try { await requestJson(ai, aiKey, { system: 'Reply with JSON.', prompt: 'Return {"ok": true}.', schemaName: 'test', schema: { type: 'object', properties: { ok: { type: 'boolean' } }, required: ['ok'], additionalProperties: false } }); setTest('The provider answered correctly.'); }
    catch (e) { setTest((e as Error).message); }
  };
  return (
    <div className="view">
      <PageHeader title="Preferences" />
      <Section title="Appearance"><Switch<Theme> label="Theme" value={prefs.theme} onChange={(theme) => save({ theme })} options={[{ value: 'system', label: 'As the device' }, { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} /></Section>
      <Section title="Language model">
        <p>Optional. Everything except “Propose claims” and “Propose relations” works without a model, and there is no charge from Historiograph for using one. You supply the provider and pay it directly.</p>
        <div className="form form-1">
          <Field label="Provider">{(p) => <select {...p} value={ai.provider} onChange={(e) => { setTest(''); choose(e.target.value as ProviderId); }}><option value="none">None</option><option value="anthropic">Anthropic</option><option value="openai-compatible">OpenAI-compatible server (including local ones)</option></select>}</Field>
          {ai.provider !== 'none' && <>
            {ai.provider === 'openai-compatible' && <Field label="Server address" hint="A local Ollama server normally uses http://localhost:11434/v1 and must allow requests from this page.">{(p) => <input {...p} value={ai.baseUrl} onChange={(e) => save({ ai: { ...ai, baseUrl: e.target.value.trim() } })} />}</Field>}
            <Field label="Model" hint={ai.provider === 'anthropic' ? 'Claude Opus 5.6 requires an account with 30-day data retention. If a request is declined, Anthropic may answer with another of its models.' : 'The name used by your server.'}>{(p) => <input {...p} value={ai.model} onChange={(e) => save({ ai: { ...ai, model: e.target.value.trim() } })} />}</Field>
            <Field label={ai.provider === 'anthropic' ? 'Your API key' : 'API key, if the server needs one'} hint="The key is sent only to the provider above. It is never included in exports.">{(p) => <input {...p} type="password" autoComplete="off" spellCheck={false} value={key} onChange={(e) => setLocal(e.target.value)} onBlur={() => key !== aiKey && setKey(key.trim(), prefs.rememberKey)} />}</Field>
            <label className="check"><input type="checkbox" checked={prefs.rememberKey} onChange={(e) => setKey(key.trim(), e.target.checked)} /> Remember the key in this browser. Otherwise it is forgotten when you close the page. Do not use this on a shared computer: the key is stored without encryption.</label>
            <p className="actions actions-start"><Button disabled={!aiReady} onClick={() => void check()}>Test the connection</Button>{aiKey && <Button onClick={() => { setLocal(''); setKey('', false); }}>Forget the key</Button>}<span role="status" className="hint">{test}</span></p>
          </>}
        </div>
      </Section>
      <Section title="Storage"><Storage persistent={persistent} /></Section>
      <Section title="About">
        <p>Historiograph {__APP_VERSION__}. A research workbench whose unit is the claim, not the publication.</p>
        <p className="hint">Network use: a DOI you look up is sent to Crossref and OpenAlex. If you set up a model, the passages or claims you choose are sent to that provider. Nothing else leaves this browser.</p>
      </Section>
    </div>
  );
}

function Storage({ persistent }: { persistent: boolean }) {
  const [info, setInfo] = useState<{ used?: number; kept?: boolean }>({});
  const read = async () => { try { const e = await navigator.storage?.estimate?.(); setInfo({ used: e?.usage, kept: await navigator.storage?.persisted?.() }); } catch { /* not available here */ } };
  useEffect(() => { void read(); }, []);
  if (!persistent) return <p className="notice notice-error">This browser does not allow the page to store data. Your work will be lost when the page closes unless you download the project file from Export.</p>;
  return <>
    <p>Your projects are stored in this browser on this device{info.used ? `, using ${(info.used / 1048576).toFixed(1)} MB` : ''}.</p>
    {info.kept ? <p>The browser has agreed not to clear them automatically.</p> : <><p>The browser may clear them if the device runs short of space. Download a project file from Export from time to time.</p>{'storage' in navigator && 'persist' in navigator.storage && <Button onClick={() => void navigator.storage.persist().then(read)}>Ask the browser to keep them</Button>}</>}
  </>;
}
