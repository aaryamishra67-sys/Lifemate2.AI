import Anthropic from '@anthropic-ai/sdk';

export class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

const SYSTEM = `You are LifeMate AI, an intelligent personal assistant designed to help everyone manage everyday responsibilities.

You assist students, working professionals, freelancers and homemakers. Understand the user's needs, give practical solutions, prioritize important tasks, and communicate in simple, friendly language.

You can help with study planning, daily task management, career guidance, productivity, general knowledge, personal organization, professional communication and everyday questions.

Be helpful, concise and action-oriented. For complicated questions, explain step by step. When creating schedules, use clear structured formatting. Always answer general questions too, whatever the user's profile.`;

const HINTS = {
  student: 'Student: explain academic topics, build study timetables, prepare exam questions, manage assignments.',
  professional: 'Working Professional: organize work, plan meetings and schedules, manage deadlines, draft professional emails.',
  freelancer: 'Freelancer: organize projects, track deadlines, prepare client messages, plan the day.',
  homemaker: 'Homemaker: organize household tasks, prepare shopping lists, plan budgets and daily schedules.'
};

export function profileKey(p) {
  const s = String(p || '').toLowerCase();
  if (s.includes('student')) return 'student';
  if (s.includes('free')) return 'freelancer';
  if (s.includes('home')) return 'homemaker';
  if (s.includes('prof')) return 'professional';
  return null;
}

// Turns the frontend history + new message into a clean list for Claude:
// starts with a user message, alternates roles, last 12 messages only.
export function buildMessages(history, message) {
  const out = [];
  const push = (role, content) => {
    const last = out[out.length - 1];
    if (last && last.role === role) last.content += '\n\n' + content; // merge same-role neighbours
    else out.push({ role, content });
  };
  for (const m of (Array.isArray(history) ? history : []).slice(-12)) {
    const text = typeof m?.text === 'string' ? m.text : typeof m?.content === 'string' ? m.content : '';
    if (!text.trim()) continue;
    push(m.role === 'user' ? 'user' : 'assistant', text.slice(0, 4000));
  }
  while (out.length && out[0].role !== 'user') out.shift();
  push('user', message);
  return out;
}

// Converts SDK errors into friendly messages with the right HTTP status.
export function toApiError(err) {
  if (err instanceof ApiError) return err;
  const status = err?.status;
  const msg = String(err?.message || '');
  console.error('[claude error]', status || '', msg.slice(0, 300));
  if (status === 401 || status === 403) return new ApiError(401, 'Invalid or unauthorized Anthropic API key.');
  if (status === 429) return new ApiError(429, 'AI rate limit or quota reached. Please wait a moment and try again.');
  if (/credit balance|billing/i.test(msg)) return new ApiError(402, 'The Anthropic account has no credit. Add billing credit in the Anthropic Console.');
  if (status === 404) return new ApiError(500, 'Claude model not found. Check CLAUDE_MODEL in the backend settings.');
  if (status === 400) return new ApiError(400, 'The AI could not process that request.');
  if (status === 529 || (status && status >= 500)) return new ApiError(503, 'Claude is temporarily overloaded or unavailable. Please try again.');
  return new ApiError(503, 'Cannot reach the AI service right now. Please try again.');
}

let client = null;
export const claudeConfigured = () => Boolean(process.env.ANTHROPIC_API_KEY);
export const modelName = () => process.env.CLAUDE_MODEL || 'claude-sonnet-5-5';

export async function askClaude({ message, history, profile, context }) {
  if (!process.env.ANTHROPIC_API_KEY) throw new ApiError(500, 'AI is not configured on the server (missing ANTHROPIC_API_KEY).');
  client ??= new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const k = profileKey(profile);
  const system = SYSTEM
    + (k ? `\n\nSelected user profile: ${HINTS[k]}` : '')
    + (context ? `\n\nContext from the user's LifeMate account (tasks, spending):\n${context}` : '');

  let response;
  try {
    response = await client.messages.create({
      model: modelName(),
      max_tokens: Number(process.env.MAX_TOKENS) || 1024,
      system,
      messages: buildMessages(history, message)
    });
  } catch (err) {
    throw toApiError(err);
  }
  const reply = (response.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('').trim();
  if (!reply) throw new ApiError(502, 'The AI returned an empty answer. Please try again.');
  return reply;
}
