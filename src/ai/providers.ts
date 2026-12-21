/**
 * Optional language-model providers.
 *
 * Nothing in Historiograph requires one. No key is bundled: requests go directly
 * from the browser to the endpoint the user configured, with the user's own key.
 */

export type ProviderId = 'none' | 'anthropic' | 'openai-compatible';

export interface AiSettings {
  provider: ProviderId;
  model: string;
  /** Used by OpenAI-compatible servers, including local ones such as Ollama. */
  baseUrl: string;
}

export const DEFAULT_AI: AiSettings = { provider: 'none', model: '', baseUrl: '' };
export const PROVIDER_DEFAULTS: Record<Exclude<ProviderId, 'none'>, Pick<AiSettings, 'model' | 'baseUrl'>> = {
  anthropic: { model: 'claude-opus-5-6', baseUrl: '' },
  'openai-compatible': { model: '', baseUrl: 'http://localhost:11434/v1' },
};

export interface JsonRequest {
  system: string;
  prompt: string;
  schemaName: string;
  schema: Record<string, unknown>;
}

export class AiError extends Error {}

export const isConfigured = (s: AiSettings, key: string): boolean =>
  (s.provider === 'anthropic' && !!key && !!s.model) || (s.provider === 'openai-compatible' && !!s.baseUrl && !!s.model);

export async function requestJson<T>(settings: AiSettings, apiKey: string, req: JsonRequest, signal?: AbortSignal): Promise<T> {
  if (!isConfigured(settings, apiKey)) throw new AiError('No AI provider is configured. Add one in Preferences.');
  const text = settings.provider === 'anthropic' ? await viaAnthropic(settings, apiKey, req, signal) : await viaOpenAiCompatible(settings, apiKey, req, signal);
  try { return JSON.parse(text) as T; }
  catch { throw new AiError('The model’s answer was not valid JSON, so it was discarded.'); }
}

/** Models for which the API accepts the server-side refusal fallback. */
const FALLBACK_MODELS = /^claude-(fable-5-[12]|opus-5(-[56])?|sonnet-5-[56])$/;

async function viaAnthropic(s: AiSettings, apiKey: string, req: JsonRequest, signal?: AbortSignal): Promise<string> {
  const { default: Anthropic } = await import('@anthropic-ai/sdk');
  // The key belongs to the person using this browser; see docs/ARCHITECTURE.md.
  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true, ...(s.baseUrl ? { baseURL: s.baseUrl } : {}) });
  try {
    const message = await client.beta.messages.stream({
      model: s.model,
      max_tokens: 32000,
      system: req.system,
      messages: [{ role: 'user', content: req.prompt }],
      output_config: { effort: 'medium', format: { type: 'json_schema', schema: req.schema } },
      ...(FALLBACK_MODELS.test(s.model) ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const } : {}),
    }, { signal }).finalMessage();
    if (message.stop_reason === 'refusal') throw new AiError('The model declined this request.');
    if (message.stop_reason === 'max_tokens') throw new AiError('The answer was cut off before it finished, so it was discarded. Try a shorter passage.');
    if (message.stop_reason !== 'end_turn') throw new AiError('The model did not return a usable answer. Trying again may help.');
    const texts = message.content.flatMap((b) => (b.type === 'text' ? [b.text] : []));
    return texts[texts.length - 1] ?? '';
  } catch (e) {
    if (e instanceof AiError) throw e;
    if (e instanceof Anthropic.APIUserAbortError) throw new AiError('The request was cancelled.');
    if (e instanceof Anthropic.AuthenticationError) throw new AiError('The API key was rejected.');
    if (e instanceof Anthropic.PermissionDeniedError) throw new AiError('This API key is not allowed to use that model.');
    if (e instanceof Anthropic.NotFoundError) throw new AiError(`The model “${s.model}” was not found.`);
    if (e instanceof Anthropic.RateLimitError) throw new AiError('The provider’s rate limit was reached. Wait a moment and try again.');
    if (e instanceof Anthropic.APIConnectionError) throw new AiError('The AI provider could not be reached from this browser.');
    if (e instanceof Anthropic.APIError) throw new AiError(`The AI provider returned an error (${e.status ?? 'unknown'}): ${e.message}`);
    throw e;
  }
}

async function viaOpenAiCompatible(s: AiSettings, apiKey: string, req: JsonRequest, signal?: AbortSignal): Promise<string> {
  let res: Response;
  try {
    res = await fetch(`${s.baseUrl.replace(/\/+$/, '')}/chat/completions`, {
      method: 'POST', signal,
      headers: { 'Content-Type': 'application/json', ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}) },
      body: JSON.stringify({
        model: s.model,
        messages: [{ role: 'system', content: `${req.system}\n\nAnswer with JSON only, matching this JSON Schema:\n${JSON.stringify(req.schema)}` }, { role: 'user', content: req.prompt }],
        response_format: { type: 'json_schema', json_schema: { name: req.schemaName, schema: req.schema, strict: true } },
      }),
    });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw new AiError('The request was cancelled.');
    throw new AiError('The server could not be reached. If it runs on this computer, check that it is started and allows requests from this page.');
  }
  if (!res.ok) throw new AiError(res.status === 401 ? 'The API key was rejected.' : `The server returned an error (${res.status}).`);
  const body = (await res.json()) as { choices?: { message?: { content?: string }; finish_reason?: string }[] };
  const choice = body.choices?.[0];
  if (choice?.finish_reason === 'length') throw new AiError('The answer was cut off before it finished, so it was discarded.');
  return (choice?.message?.content ?? '').replace(/^\s*```(?:json)?\s*|\s*```\s*$/g, '');
}
