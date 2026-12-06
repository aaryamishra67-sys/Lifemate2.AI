// src/utils/chatApi.js  -- set VITE_API_URL in frontend/.env (e.g. http://localhost:5000)
const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export async function sendChat(message, history, profile) {
  let res;
  try {
    res = await fetch(`${API}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, history, profile })
    });
  } catch {
    throw new Error('Cannot reach the server. Check your internet or that the backend is running.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) throw new Error(data.error || 'Something went wrong.');
  return data.reply;
}
