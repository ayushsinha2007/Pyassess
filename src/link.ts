// The whole test travels inside the link, so nothing is stored anywhere.
const pipe = async (data: BlobPart, t: TransformStream) => new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(t)).arrayBuffer())
export async function encode(test: object) {
  const bytes = await pipe(JSON.stringify(test), new CompressionStream('deflate-raw'))
  return btoa(Array.from(bytes, b => String.fromCharCode(b)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
export async function decode(s: string) {
  const bytes = Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))
  return JSON.parse(new TextDecoder().decode(await pipe(bytes, new DecompressionStream('deflate-raw'))))
}
