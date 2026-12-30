# Social media API

Plan and publish posts on several social networks with one request. This is how to use the API of [Postaluma](https://postaluma.com), with examples for curl, Node.js, Python and GitHub Actions.

```bash
curl https://api.postaluma.com/v1/posts \
  -H "Authorization: Bearer $POSTALUMA_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "text": "The winter blend is back",
    "channels": [{ "id": "CHANNEL_ID" }],
    "time": "2027-01-15T09:00"
  }'
```

**Networks:** Bluesky, Mastodon, Telegram, Discord, WordPress, Ghost, Dev.to and [more](https://postaluma.com/networks).

## Get a key

1. [Make an account](https://app.postaluma.com/register) and connect a channel. The free plan has 3 accounts and 30 posts a month.
2. In **Settings → Features**, switch on “API and webhooks”.
3. In **Settings → API**, press “New key”.

```bash
export POSTALUMA_KEY=…
```

A key can publish on your channels. Keep it on your server and out of your repository.

## Examples

They need nothing but the key: no packages to install. If you’d rather have one for Node.js or your terminal, there’s [postaluma](https://github.com/postaluma/postaluma-node). Node.js 20 or newer, Python 3.9 or newer.

| Example | What it does |
| --- | --- |
| [curl/first-post.sh](curl/first-post.sh) | Lists your channels and saves a draft |
| [node/post.mjs](node/post.mjs) | A post on all your channels, at your next free posting time |
| [node/post-with-picture.mjs](node/post-with-picture.mjs) | Uploads a picture from your disk and uses it |
| [node/webhook.mjs](node/webhook.mjs) | Hears when a post is out, and checks that the message is real |
| [python/post.py](python/post.py) | The same post from Python |
| [github-action/post-on-release.yml](github-action/post-on-release.yml) | A draft for every release on GitHub |

```bash
node node/post.mjs "The winter blend is back"
```

## When a post goes out

| `time` | Meaning |
| --- | --- |
| `"2027-01-15T09:00"` | The clock in your project’s time zone |
| `"2027-01-15T09:00+01:00"` | An exact moment |
| `"next"` | Your next posting time without a post |
| `"now"` | Right away |
| left out | A draft |

## A different text for one network

```json
{
  "text": "The winter blend is back. Orange, cocoa and a little smoke.",
  "channels": [
    { "id": "MASTODON_ID" },
    { "id": "BLUESKY_ID", "text": "The winter blend is back" }
  ],
  "time": "next"
}
```

## No post twice

Connections break, and then you don’t know whether the post was made. Send something of your own in the `Idempotency-Key` header, such as the number of the article. The same key again gives you the first post back, not a second one.

## Errors

The answer is always `{ "error": "…" }`, in plain words. If a network would refuse the post, nothing is saved.

| Code | Meaning |
| --- | --- |
| 400 | Something in the request, or a network would refuse the post |
| 401 | The key is missing or was deleted |
| 404 | There is no such post in this project |
| 409 | The post is being published right now |
| 429 | More than 120 requests in a minute, or 300 files in an hour |

## Everything else

- [The API, explained](https://postaluma.com/docs/api)
- [Every address and field](https://postaluma.com/docs/api-reference), also as [OpenAPI](https://api.postaluma.com/v1/openapi.json) for Postman and code generators
- [Webhooks](https://postaluma.com/docs/webhooks)
- [social-media-mcp](https://github.com/postaluma/social-media-mcp), for AI assistants
- [postaluma-node](https://github.com/postaluma/postaluma-node), the package for Node.js and the terminal
- [n8n-nodes-postaluma](https://github.com/postaluma/n8n-nodes-postaluma), for n8n

Questions: open an issue here or write to support@postaluma.com.

## License

[MIT](LICENSE). Use the examples as you like.
