// Hears when a post is out. Add its public https address in Settings, Webhooks:
//   POSTALUMA_WEBHOOK_SECRET=whsec_… node node/webhook.mjs
import { createHmac, timingSafeEqual } from 'node:crypto';
import { createServer } from 'node:http';

const secret = process.env.POSTALUMA_WEBHOOK_SECRET;
if (!secret) throw new Error('Set POSTALUMA_WEBHOOK_SECRET.');

/** `body` has to be the text exactly as it arrived. */
export function isOurs(headers, body) {
  const id = headers['webhook-id'];
  const time = headers['webhook-timestamp'];
  // Older than five minutes: somebody may be repeating it.
  if (!(Math.abs(Date.now() / 1000 - time) < 300)) return false;
  const key = Buffer.from(secret.replace('whsec_', ''), 'base64');
  const right = createHmac('sha256', key)
    .update(`${id}.${time}.${body}`)
    .digest('base64');
  const given = String(headers['webhook-signature']).replace('v1,', '');
  return (
    given.length === right.length &&
    timingSafeEqual(Buffer.from(given), Buffer.from(right))
  );
}

const server = createServer(async (request, response) => {
  const parts = [];
  for await (const part of request) parts.push(part);
  const body = Buffer.concat(parts).toString();
  if (request.method !== 'POST' || !isOurs(request.headers, body)) {
    response.writeHead(401).end();
    return;
  }
  // Answer first, work afterwards: you have 10 seconds.
  response.writeHead(204).end();
  const { type, data } = JSON.parse(body);
  if (type !== 'post.finished') return;
  for (const channel of data.post.channels)
    console.log(channel.network, channel.link ?? channel.error);
});
server.listen(process.env.PORT ?? 3000, () =>
  console.log(`Listening on port ${server.address().port}`)
);
