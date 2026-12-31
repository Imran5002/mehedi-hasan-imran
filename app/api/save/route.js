import { createHash, timingSafeEqual } from 'node:crypto';
import { valid } from '../../../lib/content';

// Commits edits to GitHub as one change. Vercel sees the commit and deploys the site and the CV again.
const hash = (s) => createHash('sha256').update(String(s)).digest();
const fail = (error, status) => Response.json({ error }, { status });

async function commit(files, message) {
  const { GITHUB_TOKEN, GITHUB_REPO, GITHUB_BRANCH = 'main', GITHUB_API = 'https://api.github.com' } = process.env;
  const git = async (path, body, method = body ? 'POST' : 'GET') => {
    const r = await fetch(`${GITHUB_API}/repos/${GITHUB_REPO}/git/${path}`, { method, cache: 'no-store', body: body && JSON.stringify(body), headers: { Authorization: `Bearer ${GITHUB_TOKEN}`, Accept: 'application/vnd.github+json', 'User-Agent': 'portfolio-editor' } });
    if (!r.ok) throw new Error(`GitHub ${r.status}`);
    return r.json();
  };
  const parent = (await git(`ref/heads/${GITHUB_BRANCH}`)).object.sha, base = (await git(`commits/${parent}`)).tree.sha, tree = [];
  for (const [path, content] of files) tree.push({ path, mode: '100644', type: 'blob', sha: (await git('blobs', { content, encoding: 'base64' })).sha });
  const made = await git('commits', { message, tree: (await git('trees', { base_tree: base, tree })).sha, parents: [parent] });
  await git(`refs/heads/${GITHUB_BRANCH}`, { sha: made.sha }, 'PATCH');
}

export async function POST(request) {
  const { ADMIN_PASSWORD, GITHUB_TOKEN, GITHUB_REPO } = process.env;
  if (!ADMIN_PASSWORD || ADMIN_PASSWORD.length < 12 || !GITHUB_TOKEN || !/^[\w.-]+\/[\w.-]+$/.test(GITHUB_REPO || ''))
    return fail('Saving is not set up yet. Add the three settings from the README in Vercel. The password needs 12 or more characters.', 503);
  let body;
  try { body = await request.json(); } catch { return fail('The request could not be read.', 400); }
  if (typeof body?.password !== 'string' || !timingSafeEqual(hash(body.password), hash(ADMIN_PASSWORD))) {
    await new Promise((r) => setTimeout(r, 1500));
    return fail('Wrong password.', 401);
  }
  if (!valid(body.content)) return fail('Part of the content is missing or has the wrong form.', 400);
  const files = Object.entries(body.files || {});
  if (files.some(([path, data]) => !/^\/uploads\/[a-z0-9-]{1,80}\.(jpe?g|png|webp)$/.test(path) || typeof data !== 'string')) return fail('One of the pictures cannot be used.', 400);
  try {
    await commit([...files.map(([path, data]) => [`public${path}`, data]), ['content/site.json', Buffer.from(JSON.stringify(body.content, null, 2) + '\n').toString('base64')]], String(body.note || 'Update website').slice(0, 90));
    return Response.json({ ok: true });
  } catch (e) { return fail(`GitHub did not accept the change (${e.message}). Check the token and the repository name.`, 502); }
}
