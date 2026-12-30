import { createRequire } from 'node:module';
import { readFile, readdir } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import type { APIRoute } from 'astro';

// Static files for GitHub Pages. A .bin suffix avoids automatic HTTP decoding.
// Use the single-thread build, which needs no cross-origin isolation headers.
export async function getStaticPaths() {
  const resolve = createRequire(import.meta.url).resolve;
  const root = 'src/assets/rm65';
  const files = await readdir(root, { recursive: true });
  const assets = files.filter(name => /\.(obj|stl)$/i.test(name)).map(name => ({
    params: { asset: name + '.bin' }, props: { path: root + '/' + name }
  }));
  assets.push(
    { params: { asset: 'mujoco.bin' }, props: { path: resolve('@mujoco/mujoco/mujoco.wasm') } },
    { params: { asset: 'mujoco.js' }, props: { path: resolve('@mujoco/mujoco') } }
  );
  return assets;
}

export const GET: APIRoute = async ({ params, props }) => {
  const bytes = await readFile(props.path);
  const script = params.asset === 'mujoco.js';
  return new Response(script ? bytes : gzipSync(bytes, { level: 9 }), {
    headers: { 'Content-Type': script ? 'text/javascript' : 'application/octet-stream' }
  });
};
