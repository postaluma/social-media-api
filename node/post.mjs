// A post on all your channels, at your next free posting time:
//   node node/post.mjs "The winter blend is back"
import { channels, createPost } from './postaluma.mjs';

const text = process.argv[2];
if (!text) throw new Error('Write the text of the post after the command.');

const all = await channels();
const { post } = await createPost({
  text,
  channels: all.map(({ id }) => ({ id })),
  time: 'next',
});
console.log(`Planned for ${post.time}: ${all.map((c) => c.name).join(', ')}`);
