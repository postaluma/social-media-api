// Uploads a picture and saves a draft with it:
//   node node/post-with-picture.mjs cup.jpg "A cup on a red table" "New today"
import { openAsBlob } from 'node:fs';
import { basename } from 'node:path';
import { channels, createPost, postaluma } from './postaluma.mjs';

const [file, alt, text] = process.argv.slice(2);
if (!text) throw new Error('Give a file, what it shows, and the text.');

const form = new FormData();
form.append('file', await openAsBlob(file), basename(file));
const { media } = await postaluma('/media', { method: 'POST', body: form });

const { post } = await createPost({
  text,
  channels: (await channels()).map(({ id }) => ({ id })),
  media: [{ id: media.id, alt }],
});
console.log(`Saved as a ${post.status}.`);
