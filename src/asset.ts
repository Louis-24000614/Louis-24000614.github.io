export const labPath = import.meta.env.BASE_URL + 'lab/';

export async function loadBinary(name: string) {
  const response = await fetch(labPath + name + '.bin');
  if (!response.ok || !response.body) throw new Error('Could not load ' + name);
  const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream).arrayBuffer();
}
