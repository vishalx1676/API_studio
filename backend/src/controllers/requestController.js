import axios from 'axios';
import net from 'node:net';
import History from '../models/History.js';
import asyncHandler from '../utils/asyncHandler.js';

const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];
const MAX_RESPONSE = 1024 * 1024;

function isPrivateIPv4(ip) {
  const p = ip.split('.').map(Number);
  return p.length !== 4 || p.some(n => !Number.isInteger(n) || n < 0 || n > 255) ||
    p[0] === 10 || p[0] === 127 || p[0] === 0 || p[0] >= 224 ||
    (p[0] === 169 && p[1] === 254) || (p[0] === 172 && p[1] >= 16 && p[1] <= 31) ||
    (p[0] === 192 && p[1] === 168);
}
function validateTarget(raw) {
  let url;
  try { url = new URL(raw); } catch { throw Object.assign(new Error('Enter a valid URL'), { statusCode: 400 }); }
  if (!['http:', 'https:'].includes(url.protocol)) throw Object.assign(new Error('Only HTTP and HTTPS URLs are supported'), { statusCode: 400 });
  if (url.username || url.password) throw Object.assign(new Error('Credentials in URLs are not allowed'), { statusCode: 400 });
  const host = url.hostname.toLowerCase();
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local')) {
    throw Object.assign(new Error('Local network targets are blocked'), { statusCode: 400 });
  }
  const family = net.isIP(host);
  if (family === 4 && isPrivateIPv4(host)) throw Object.assign(new Error('Private or reserved IP targets are blocked'), { statusCode: 400 });
  if (family === 6 && (host === '::1' || host.startsWith('fc') || host.startsWith('fd') || host.startsWith('fe80'))) {
    throw Object.assign(new Error('Private or reserved IP targets are blocked'), { statusCode: 400 });
  }
  return url;
}
function buildHeaders(input = {}, auth = {}) {
  const headers = {};
  for (const [key, value] of Object.entries(input)) {
    if (typeof key !== 'string' || typeof value !== 'string' || key.length > 100 || value.length > 4000) continue;
    if (/[\r\n]/.test(key + value)) continue;
    headers[key] = value;
  }
  if (auth.type === 'bearer' && auth.token) headers.Authorization = `Bearer ${String(auth.token).slice(0, 4000)}`;
  if (auth.type === 'apiKey' && auth.key && auth.value) headers[String(auth.key).slice(0, 100)] = String(auth.value).slice(0, 4000);
  return headers;
}

export const executeRequest = asyncHandler(async (req, res) => {
  const { name, method, url, headers = {}, params = {}, body = null, auth = { type: 'none' } } = req.body;
  const verb = String(method || '').toUpperCase();
  if (!METHODS.includes(verb)) return res.status(400).json({ message: 'Choose a supported HTTP method' });
  if (typeof url !== 'string' || url.length > 2048) return res.status(400).json({ message: 'A valid URL is required (max 2048 characters)' });
  const target = validateTarget(url);
  if (body && JSON.stringify(body).length > 100000) return res.status(400).json({ message: 'Request body is too large' });
  const started = Date.now();
  let responsePayload;
  try {
    const result = await axios({
      method: verb, url: target.toString(), headers: buildHeaders(headers, auth),
      params: params && typeof params === 'object' ? params : {},
      data: ['GET', 'DELETE'].includes(verb) ? undefined : body,
      timeout: 15000, maxRedirects: 0, maxContentLength: MAX_RESPONSE,
      maxBodyLength: 100000, validateStatus: () => true,
      responseType: 'text', transformResponse: [(data) => data]
    });
    const raw = typeof result.data === 'string' ? result.data : JSON.stringify(result.data);
    let parsed = raw;
    try { parsed = JSON.parse(raw); } catch {}
    responsePayload = {
      status: result.status, statusText: result.statusText, duration: Date.now() - started,
      headers: result.headers, data: parsed, size: Buffer.byteLength(raw)
    };
  } catch (error) {
    responsePayload = {
      status: error.response?.status || 0, statusText: 'Request failed',
      duration: Date.now() - started, headers: error.response?.headers || {},
      data: error.message, error: error.code || 'REQUEST_ERROR', size: 0
    };
  }
  const record = await History.create({
    user: req.user._id, name: String(name || `${verb} ${target.hostname}`).slice(0, 100),
    request: { method: verb, url: target.toString(), headers, params, body, auth },
    response: responsePayload
  });
  res.json({ historyId: record._id, request: record.request, response: responsePayload });
});

export const rerunRequest = asyncHandler(async (req, res, next) => {
  const record = await History.findOne({ _id: req.params.id, user: req.user._id });
  if (!record) return res.status(404).json({ message: 'History item not found' });
  req.body = { name: record.name, ...record.request };
  return executeRequest(req, res, next);
});
