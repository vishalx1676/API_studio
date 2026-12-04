import { useState } from 'react';
import { Activity, ArrowDownToLine, ChevronDown, Clock3, Code2, Copy, FileJson, Loader2, Play, Plus, Send, Trash2 } from 'lucide-react';
import api from '../lib/api';

const METHODS = ['GET','POST','PUT','PATCH','DELETE'];
const pretty = (value) => { try { return JSON.stringify(typeof value === 'string' ? JSON.parse(value) : value, null, 2); } catch { return String(value ?? ''); } };
const initialTabs = [{ key: 'headers', label: 'Headers' }, { key: 'params', label: 'Params' }, { key: 'body', label: 'Body' }, { key: 'auth', label: 'Authorization' }];

export default function Workspace({ seed }) {
  const [method, setMethod] = useState(seed?.request?.method || 'GET');
  const [url, setUrl] = useState(seed?.request?.url || 'https://jsonplaceholder.typicode.com/posts/1');
  const [name, setName] = useState(seed?.name || '');
  const [headersText, setHeadersText] = useState(pretty(seed?.request?.headers || { 'Content-Type': 'application/json' }));
  const [paramsText, setParamsText] = useState(pretty(seed?.request?.params || {}));
  const [bodyText, setBodyText] = useState(pretty(seed?.request?.body || { title: 'Hello API Studio', body: 'Testing an endpoint', userId: 1 }));
  const [authType, setAuthType] = useState(seed?.request?.auth?.type || 'none');
  const [authToken, setAuthToken] = useState(seed?.request?.auth?.token || '');
  const [apiKeyName, setApiKeyName] = useState(seed?.request?.auth?.key || 'x-api-key');
  const [apiKeyValue, setApiKeyValue] = useState(seed?.request?.auth?.value || '');
  const [activeTab, setActiveTab] = useState('headers');
  const [response, setResponse] = useState(seed?.response || null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [responseTab, setResponseTab] = useState('body');

  const parse = (text, label) => {
    try { const value = JSON.parse(text || '{}'); if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(); return value; }
    catch { throw new Error(`${label} must be a valid JSON object`); }
  };
  const run = async () => {
    setError(''); setBusy(true);
    try {
      if (!/^https?:\/\//i.test(url.trim())) throw new Error('Enter a complete http:// or https:// URL');
      const payload = {
        name, method, url: url.trim(), headers: parse(headersText, 'Headers'), params: parse(paramsText, 'Params'),
        body: ['GET','DELETE'].includes(method) ? null : parse(bodyText, 'Body'),
        auth: authType === 'bearer' ? { type: 'bearer', token: authToken } : authType === 'apiKey' ? { type: 'apiKey', key: apiKeyName, value: apiKeyValue } : { type: 'none' }
      };
      const { data } = await api.post('/requests/execute', payload);
      setResponse(data.response);
    } catch (e) { setError(e.response?.data?.message || e.message || 'Request failed'); }
    finally { setBusy(false); }
  };
  const copy = async (value) => { try { await navigator.clipboard.writeText(pretty(value)); } catch {} };
  const statusColor = response?.status >= 200 && response?.status < 300 ? 'text-emerald-300' : response?.status >= 400 ? 'text-rose-300' : 'text-amber-300';

  return <div className="min-w-0 space-y-5">
    <div className="flex flex-wrap items-end justify-between gap-3"><div><div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[.2em] text-indigo-300"><Activity size={14}/> API playground</div><h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">Make a request<span className="text-violet-300">.</span></h1><p className="mt-2 text-sm text-slate-400">Build, send, and inspect HTTP requests in one workspace.</p></div><div className="rounded-xl border border-white/10 bg-white/[.03] px-3 py-2 text-xs text-slate-400"><span className="mr-2 inline-block h-2 w-2 rounded-full bg-emerald-400"/> Workspace ready</div></div>
    <section className="glass rounded-2xl p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Request name <span className="font-normal normal-case tracking-normal">(optional)</span></label><span className="text-xs text-slate-600">HTTP client</span></div>
      <input className="field mb-3" placeholder="e.g. Get user profile" value={name} onChange={e=>setName(e.target.value)}/>
      <div className="flex flex-col gap-2 sm:flex-row"><select className="field w-full font-bold sm:w-32" value={method} onChange={e=>setMethod(e.target.value)}>{METHODS.map(m=><option key={m}>{m}</option>)}</select><input className="field min-w-0 flex-1 font-mono text-sm" value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://api.example.com/v1/resource" onKeyDown={e=>e.key==='Enter'&&run()}/><button onClick={run} disabled={busy} className="btn-primary flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-bold disabled:opacity-60">{busy?<Loader2 className="animate-spin" size={17}/>:<Send size={16}/>} Send</button></div>
      <div className="mt-5 flex flex-wrap gap-1 border-b border-white/10">{initialTabs.map(t=><button key={t.key} onClick={()=>setActiveTab(t.key)} className={`border-b-2 px-4 py-3 text-sm transition ${activeTab===t.key?'border-violet-400 text-white':'border-transparent text-slate-500 hover:text-slate-200'}`}>{t.label}</button>)}</div>
      <div className="pt-4">
        {activeTab==='headers'&&<div><div className="mb-2 text-xs text-slate-500">JSON object of request headers</div><textarea className="field min-h-36 resize-y font-mono text-sm" value={headersText} onChange={e=>setHeadersText(e.target.value)} spellCheck="false"/></div>}
        {activeTab==='params'&&<div><div className="mb-2 text-xs text-slate-500">Query string parameters as a JSON object</div><textarea className="field min-h-36 resize-y font-mono text-sm" value={paramsText} onChange={e=>setParamsText(e.target.value)} spellCheck="false"/></div>}
        {activeTab==='body'&&<div><div className="mb-2 text-xs text-slate-500">JSON request body · ignored for GET and DELETE</div><textarea className="field min-h-36 resize-y font-mono text-sm" value={bodyText} onChange={e=>setBodyText(e.target.value)} spellCheck="false"/></div>}
        {activeTab==='auth'&&<div className="max-w-xl space-y-3"><label className="text-xs text-slate-500">Authentication type</label><select className="field" value={authType} onChange={e=>setAuthType(e.target.value)}><option value="none">No authentication</option><option value="bearer">Bearer token</option><option value="apiKey">API key (header)</option></select>{authType==='bearer'&&<input className="field font-mono" type="password" placeholder="Paste bearer token" value={authToken} onChange={e=>setAuthToken(e.target.value)}/ >}{authType==='apiKey'&&<div className="grid gap-3 sm:grid-cols-2"><input className="field" placeholder="Header name (x-api-key)" value={apiKeyName} onChange={e=>setApiKeyName(e.target.value)}/><input className="field" type="password" placeholder="API key value" value={apiKeyValue} onChange={e=>setApiKeyValue(e.target.value)}/></div>}<p className="text-xs text-slate-600">Credentials are sent to the API target and are not shown in the response panel. Request history currently stores request configuration, so avoid using production secrets.</p></div>}
      </div>
      {error&&<div className="mt-4 rounded-xl border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{error}</div>}
    </section>
    <section className="glass overflow-hidden rounded-2xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-4 sm:px-5"><div><div className="flex items-center gap-2 text-sm font-semibold"><Code2 size={16} className="text-violet-300"/> Response</div><p className="mt-1 text-xs text-slate-500">The server response will appear here</p></div>{response&&<div className="flex flex-wrap items-center gap-3 text-xs"><span className={`font-bold ${statusColor}`}>{response.status||'ERR'} {response.statusText}</span><span className="flex items-center gap-1 text-slate-400"><Clock3 size={13}/>{response.duration} ms</span><span className="text-slate-500">{(response.size/1024).toFixed(2)} KB</span></div>}</div>
      {!response?<div className="grid min-h-56 place-items-center px-6 py-12 text-center"><div><div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-indigo-500/10 text-indigo-300"><FileJson size={23}/></div><p className="mt-4 text-sm font-semibold text-slate-300">Waiting for your first request</p><p className="mt-1 text-xs text-slate-500">Send a request to inspect its response payload.</p></div></div>:<><div className="flex gap-1 border-b border-white/10 px-4">{['body','headers'].map(t=><button key={t} onClick={()=>setResponseTab(t)} className={`border-b-2 px-4 py-3 text-xs font-semibold capitalize ${responseTab===t?'border-violet-400 text-white':'border-transparent text-slate-500'}`}>{t}</button>)}<button onClick={()=>copy(responseTab==='body'?response.data:response.headers)} className="ml-auto flex items-center gap-2 px-3 text-xs text-slate-400 hover:text-white"><Copy size={13}/> Copy</button></div><pre className="scrollbar max-h-[440px] overflow-auto p-5 text-xs leading-6 text-emerald-100/90">{pretty(responseTab==='body'?response.data:response.headers)}</pre></>}
    </section>
  </div>;
}
