// Runs Python in the visitor's own browser (Pyodide) inside a worker that can be killed on timeout.
const src = `
importScripts('https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js')
const ready = loadPyodide().then(p => (postMessage({ ready: true }), p))
onmessage = async e => {
  const py = await ready
  py.globals.set('_code', e.data.code); py.globals.set('_in', e.data.input)
  try {
    postMessage({ out: py.runPython(\`
import sys, io
sys.stdin, sys.stdout = io.StringIO(_in), io.StringIO()
exec(_code, {"__name__": "__main__"})
sys.stdout.getvalue()\`) })
  } catch (err) { postMessage({ err: String(err).trim().split('\\n').pop() }) }
}`
let worker: Worker | undefined, ready: Promise<void>
function start() {
  worker = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })))
  ready = new Promise((ok, no) => {
    const fail = () => { worker?.terminate(); worker = undefined; no(new Error('Python could not load. Check your connection and try again.')) }
    const t = setTimeout(fail, 60000)
    worker!.onerror = fail
    worker!.onmessage = () => { clearTimeout(t); ok() }
  })
}
export async function run(code: string, input: string): Promise<{ out?: string; err?: string }> {
  if (!worker) start()
  await ready
  return new Promise(done => {
    const t = setTimeout(() => { worker!.terminate(); worker = undefined; done({ err: 'Time limit exceeded (5 seconds)' }) }, 5000)
    worker!.onmessage = e => { clearTimeout(t); done(e.data) }
    worker!.postMessage({ code, input })
  })
}
