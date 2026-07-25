// Server-side proxy for OpenAI Chat Completions.
//
// The browser must never hold the OpenAI key: anything shipped to the client is
// readable by the user, so the previous "obfuscated key embedded in index.html"
// approach leaked the key to anyone who opened View Source. The key now lives in
// Secret Manager and only this function can read it.
//
// Set the secret before the first deploy (the value is never stored in git):
//   npx firebase-tools functions:secrets:set OPENAI_API_KEY --project essay-tutor-et

const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { defineSecret } = require('firebase-functions/params');
const logger = require('firebase-functions/logger');

const OPENAI_API_KEY = defineSecret('OPENAI_API_KEY');

// Callers may pass a model name, so it has to be allowlisted here: without this
// a user could edit localStorage and bill us for an expensive model.
const ALLOWED_MODELS = new Set(['gpt-4o-mini', 'gpt-4o']);
const DEFAULT_MODEL = 'gpt-4o-mini';

// The longest legitimate prompt is an essay draft plus its outline; this leaves
// generous headroom while capping the cost of a single abusive request.
const MAX_PROMPT_CHARS = 24000;

exports.chat = onCall(
    {
        secrets: [OPENAI_API_KEY],
        region: 'asia-northeast3',
        maxInstances: 10,
        timeoutSeconds: 120,
    },
    async (request) => {
        // Signed-in users only. This is what stops the endpoint from becoming a
        // free, anonymous OpenAI relay now that the key is no longer in the client.
        if (!request.auth) {
            throw new HttpsError('unauthenticated', '로그인 후 이용해주세요.');
        }

        const data = request.data || {};
        const prompt = typeof data.prompt === 'string' ? data.prompt : '';
        if (!prompt.trim()) {
            throw new HttpsError('invalid-argument', '요청 내용이 비어 있습니다.');
        }
        if (prompt.length > MAX_PROMPT_CHARS) {
            throw new HttpsError('invalid-argument', '글이 너무 깁니다. 조금 줄여서 다시 시도해주세요.');
        }

        const model = ALLOWED_MODELS.has(data.model) ? data.model : DEFAULT_MODEL;

        const rawTemp = Number(data.temperature);
        const temperature = Number.isFinite(rawTemp)
            ? Math.min(Math.max(rawTemp, 0), 2)
            : 0.7;

        let response;
        try {
            response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${OPENAI_API_KEY.value()}`,
                },
                body: JSON.stringify({
                    model,
                    messages: [{ role: 'user', content: prompt }],
                    temperature,
                }),
            });
        } catch (netErr) {
            logger.error('OpenAI request failed', netErr);
            throw new HttpsError('unavailable', 'AI 서버에 연결하지 못했습니다. 잠시 후 다시 시도해주세요.');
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
            logger.error('OpenAI returned an error', {
                status: response.status,
                message: payload && payload.error && payload.error.message,
            });
            if (response.status === 429) {
                throw new HttpsError('resource-exhausted', 'AI 요청이 많습니다. 잠시 후 다시 시도해주세요.');
            }
            throw new HttpsError('internal', 'AI 요청이 실패했습니다. 잠시 후 다시 시도해주세요.');
        }

        const content = payload && payload.choices && payload.choices[0] && payload.choices[0].message
            ? payload.choices[0].message.content
            : null;
        if (!content) {
            throw new HttpsError('internal', 'AI 응답이 비어 있습니다. 잠시 후 다시 시도해주세요.');
        }

        return { content };
    }
);
