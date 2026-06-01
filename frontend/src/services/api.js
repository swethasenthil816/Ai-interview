const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

/**
 * Generic fetch wrapper with error handling.
 */
async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000); // 30s timeout

  const config = {
    headers: {
      'Content-Type': 'application/json',
    },
    signal: controller.signal,
    ...options,
  };

  try {
    const response = await fetch(url, config);

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}));
      const message = errorBody.error || errorBody.message || `Request failed with status ${response.status}`;
      throw new Error(message);
    }

    return await response.json();
  } catch (error) {
    if (error instanceof TypeError && error.message === 'Failed to fetch') {
      throw new Error('Unable to connect to the server. Please check your connection and try again.');
    }
    throw error;
  }
}

/**
 * Start a new interview session.
 * @param {string} role - The job role (e.g. "Python Developer")
 * @param {string} experience - Experience level (e.g. "Junior (1-3 years)")
 * @returns {Promise<{ session_id: string, question: string }>}
 */
export async function startInterview(role, experience) {
  return request('/interview/start', {
    method: 'POST',
    body: JSON.stringify({ role, experience }),
  });
}

/**
 * Submit a candidate's answer and get the next question.
 * @param {string} sessionId - The current session ID
 * @param {string} answer - The candidate's answer text
 * @returns {Promise<{ next_question?: string, is_complete: boolean }>}
 */
export async function submitAnswer(sessionId, answer) {
  return request('/interview/answer', {
    method: 'POST',
    body: JSON.stringify({ session_id: sessionId, answer }),
  });
}

/**
 * End the interview session and get final results.
 * @param {string} sessionId - The session ID to end
 * @returns {Promise<Object>}
 */
export async function endInterview(sessionId) {
  return request('/interview/end', {
    method: 'POST',
    body: JSON.stringify({ session_id: sessionId }),
  });
}
