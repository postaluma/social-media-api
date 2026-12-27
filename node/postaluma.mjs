const api = `${process.env.POSTALUMA_API ?? 'https://api.postaluma.com'}/v1`;
const key = process.env.POSTALUMA_KEY;
if (!key) {
  console.error('Set POSTALUMA_KEY to a key from Settings, API.');
  process.exit(1);
}

/** One request. What went wrong comes back in plain words. */
export async function postaluma(path, { headers, ...options } = {}) {
  const answer = await fetch(api + path, {
    ...options,
    headers: { authorization: `Bearer ${key}`, ...headers },
  });
  const body = await answer.json();
  if (!answer.ok) {
    console.error(body.error);
    process.exit(1);
  }
  return body;
}

/** `requestId`: the same one again gives you the first post back, not a second. */
export const createPost = (post, requestId) =>
  postaluma('/posts', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      ...(requestId && { 'idempotency-key': requestId }),
    },
    body: JSON.stringify(post),
  });

/** The channels that can take a post right now. */
export const channels = async () =>
  (await postaluma('/channels')).channels.filter(
    (channel) => !channel.needs_reconnecting && !channel.paused
  );
