"""A post on all your channels, at your next free posting time:

    python3 python/post.py "The winter blend is back"
"""

import json
import os
import sys
import urllib.error
import urllib.request

API = os.environ.get("POSTALUMA_API", "https://api.postaluma.com") + "/v1"


def postaluma(path, body=None, request_id=None):
    """One request. With a body it's a POST."""
    headers = {
        "Authorization": f"Bearer {os.environ['POSTALUMA_KEY']}",
        "User-Agent": "postaluma-example",
    }
    if body is not None:
        headers["Content-Type"] = "application/json"
    if request_id:
        # The same one again gives you the first post back, not a second.
        headers["Idempotency-Key"] = request_id
    data = None if body is None else json.dumps(body).encode()
    request = urllib.request.Request(API + path, data, headers)
    try:
        with urllib.request.urlopen(request) as answer:
            return json.load(answer)
    except urllib.error.HTTPError as error:
        sys.exit(json.load(error)["error"])


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit("Write the text of the post after the command.")
    channels = [
        channel
        for channel in postaluma("/channels")["channels"]
        if not channel["needs_reconnecting"] and not channel["paused"]
    ]
    post = postaluma(
        "/posts",
        {
            "text": sys.argv[1],
            "channels": [{"id": channel["id"]} for channel in channels],
            "time": "next",
        },
    )["post"]
    print(f"Planned for {post['time']}:", ", ".join(c["name"] for c in channels))
