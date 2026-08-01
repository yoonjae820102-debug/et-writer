// Server-side proxy for OpenAI Chat Completions, running on Cloudflare Workers.
//
// Two problems this solves, both of which broke the previous browser-direct call:
//   1. The OpenAI key must never reach the client. Anything shipped in index.html
//      is readable via View Source, obfuscated or not.
//   2. api.openai.com does not answer the CORS preflight that a POST with an
//      Authorization header triggers, so the browser could not call it at all.
//
// The client sends a Firebase ID token instead; this Worker verifies it and
// makes the OpenAI call with the key held in Worker secrets.
//
// Set the secret before the first deploy (the value is never stored in git):
//   npx wrangler secret put OPENAI_API_KEY

const ALLOWED_ORIGINS = new Set([
    'https://essay-tutor-et.web.app',
    'https://essay-tutor-et.firebaseapp.com',
    'http://localhost:5000',
]);

// Callers may pass a model name, so it has to be allowlisted here: without this
// a user could edit localStorage and bill us for an expensive model.
const ALLOWED_MODELS = new Set(['gpt-4o-mini', 'gpt-4o']);
const DEFAULT_MODEL = 'gpt-4o-mini';

// The longest legitimate prompt is an essay draft plus its outline; this leaves
// generous headroom while capping the cost of a single abusive request.
const MAX_PROMPT_CHARS = 24000;

// Google publishes the Firebase token-signing keys as JWKs, which WebCrypto can
// import directly. (The x509 endpoint would need ASN.1 parsing to get the SPKI.)
const JWKS_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';

// Clock skew allowance when checking iat/exp, in seconds.
const SKEW = 60;

let jwksCache = { keys: null, expiresAt: 0 };

function corsHeaders(origin) {
    return {
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Max-Age': '3600',
        Vary: 'Origin',
    };
}

function jsonError(message, status, origin) {
    return new Response(JSON.stringify({ error: message }), {
        status,
        headers: { 'Content-Type': 'application/json', ...corsHeaders(origin) },
    });
}

function base64UrlDecode(segment) {
    const padded = segment.replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(padded + '='.repeat((4 - (padded.length % 4)) % 4));
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
}

function base64UrlToBytes(segment) {
    const padded = segment.replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(padded + '='.repeat((4 - (padded.length % 4)) % 4));
    return Uint8Array.from(binary, (c) => c.charCodeAt(0));
}

async function getSigningKey(kid) {
    const now = Date.now();
    if (!jwksCache.keys || now >= jwksCache.expiresAt) {
        const res = await fetch(JWKS_URL);
        if (!res.ok) throw new Error('jwks fetch failed');
        const body = await res.json();
        // Respect Google's cache header; fall back to an hour.
        const cacheControl = res.headers.get('cache-control') || '';
        const maxAge = /max-age=(\d+)/.exec(cacheControl);
        const ttl = maxAge ? Number(maxAge[1]) * 1000 : 3600 * 1000;
        jwksCache = { keys: body.keys || [], expiresAt: now + ttl };
    }
    return (jwksCache.keys || []).find((k) => k.kid === kid) || null;
}

// Verifies a Firebase ID token and returns its claims, or null if invalid.
// Rejecting here is what stops the Worker from being a free anonymous OpenAI relay.
async function verifyIdToken(token, projectId) {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    let header;
    let claims;
    try {
        header = JSON.parse(base64UrlDecode(parts[0]));
        claims = JSON.parse(base64UrlDecode(parts[1]));
    } catch (e) {
        return null;
    }

    if (header.alg !== 'RS256' || !header.kid) return null;

    const jwk = await getSigningKey(header.kid);
    if (!jwk) return null;

    let key;
    try {
        key = await crypto.subtle.importKey(
            'jwk',
            { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: 'RS256', ext: true },
            { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
            false,
            ['verify'],
        );
    } catch (e) {
        return null;
    }

    const signed = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
    const valid = await crypto.subtle.verify(
        'RSASSA-PKCS1-v1_5',
        key,
        base64UrlToBytes(parts[2]),
        signed,
    );
    if (!valid) return null;

    const now = Math.floor(Date.now() / 1000);
    if (typeof claims.exp !== 'number' || claims.exp <= now - SKEW) return null;
    if (typeof claims.iat !== 'number' || claims.iat > now + SKEW) return null;
    if (claims.aud !== projectId) return null;
    if (claims.iss !== `https://securetoken.google.com/${projectId}`) return null;
    if (!claims.sub) return null;

    return claims;
}

export default {
    async fetch(request, env) {
        const origin = request.headers.get('Origin') || '';
        const allowedOrigin = ALLOWED_ORIGINS.has(origin) ? origin : '';

        if (request.method === 'OPTIONS') {
            if (!allowedOrigin) return new Response(null, { status: 403 });
            return new Response(null, { status: 204, headers: corsHeaders(allowedOrigin) });
        }

        if (!allowedOrigin) {
            return jsonError('허용되지 않은 요청입니다.', 403, '');
        }
        if (request.method !== 'POST') {
            return jsonError('지원하지 않는 요청 방식입니다.', 405, allowedOrigin);
        }
        if (!env.OPENAI_API_KEY) {
            console.error('OPENAI_API_KEY secret is not set');
            return jsonError('AI 서버 설정이 완료되지 않았습니다.', 500, allowedOrigin);
        }

        // Signed-in users only.
        const authHeader = request.headers.get('Authorization') || '';
        const idToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
        if (!idToken) {
            return jsonError('로그인 후 이용해주세요.', 401, allowedOrigin);
        }

        let claims;
        try {
            claims = await verifyIdToken(idToken, env.FIREBASE_PROJECT_ID);
        } catch (e) {
            console.error('token verification error', e);
            return jsonError('로그인 확인에 실패했습니다. 다시 로그인해주세요.', 401, allowedOrigin);
        }
        if (!claims) {
            return jsonError('로그인이 만료되었습니다. 다시 로그인해주세요.', 401, allowedOrigin);
        }

        let data;
        try {
            data = await request.json();
        } catch (e) {
            data = {};
        }
        data = data || {};

        const prompt = typeof data.prompt === 'string' ? data.prompt : '';
        if (!prompt.trim()) {
            return jsonError('요청 내용이 비어 있습니다.', 400, allowedOrigin);
        }
        if (prompt.length > MAX_PROMPT_CHARS) {
            return jsonError('글이 너무 깁니다. 조금 줄여서 다시 시도해주세요.', 400, allowedOrigin);
        }

        const model = ALLOWED_MODELS.has(data.model) ? data.model : DEFAULT_MODEL;

        const rawTemp = Number(data.temperature);
        const temperature = Number.isFinite(rawTemp) ? Math.min(Math.max(rawTemp, 0), 2) : 0.7;

        let response;
        try {
            response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${env.OPENAI_API_KEY}`,
                },
                body: JSON.stringify({
                    model,
                    messages: [{ role: 'user', content: prompt }],
                    temperature,
                }),
            });
        } catch (netErr) {
            console.error('OpenAI request failed', netErr);
            return jsonError('AI 서버에 연결하지 못했습니다. 잠시 후 다시 시도해주세요.', 503, allowedOrigin);
        }

        let payload = null;
        try {
            payload = await response.json();
        } catch (e) {
            payload = null;
        }

        if (!response.ok) {
            // Log the provider's message for us, but don't return it to the client:
            // OpenAI errors can echo account and key details.
            console.error('OpenAI returned an error', response.status, payload && payload.error && payload.error.message);
            if (response.status === 429) {
                return jsonError('AI 요청이 많습니다. 잠시 후 다시 시도해주세요.', 429, allowedOrigin);
            }
            return jsonError('AI 요청이 실패했습니다. 잠시 후 다시 시도해주세요.', 502, allowedOrigin);
        }

        const content = payload && payload.choices && payload.choices[0] && payload.choices[0].message
            ? payload.choices[0].message.content
            : null;
        if (!content) {
            return jsonError('AI 응답이 비어 있습니다. 잠시 후 다시 시도해주세요.', 502, allowedOrigin);
        }

        return new Response(JSON.stringify({ content }), {
            headers: { 'Content-Type': 'application/json', ...corsHeaders(allowedOrigin) },
        });
    },
};
