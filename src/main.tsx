import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom'
import { Copy, Plus, Trash2 } from 'lucide-react'
import { bank, order, shuffle, type Q } from './bank'
import { run } from './py'
import { decode, encode } from './link'
import './styles.css'

const norm = (s = '') => s.replace(/\r\n/g, '\n').replace(/\n+$/, '')
const topics = order
const names = { mcq: 'Multiple choice', output: 'Output prediction', coding: 'Coding' }

function Home() {
  return <>
    <section className="card pink grid items-center gap-8 md:grid-cols-2 md:p-12">
      <div><h1 className="text-5xl md:text-6xl">Create. Challenge. Learn.</h1>
        <p className="my-6">Turn Python concepts into interactive assessments. Build your own tests, challenge your friends, and discover what you really know.</p>
        <Link className="btn" to="/create">Create an Assessment</Link></div>
      <div className="space-y-4" aria-hidden>
        <div className="card blue -rotate-2 font-mono">for i in range(3):<br />&nbsp;&nbsp;print(i)</div>
        <div className="card soft ml-10 rotate-2">✓ 0, 1, 2. Correct!</div></div>
    </section>
    <section className="mt-6 grid gap-4 md:grid-cols-3">
      {[['blue', 'Create', 'Design your own assessments.'], ['soft', 'Challenge', 'Share tests with anyone.'], ['lav', 'Discover', 'Understand your strengths.']].map(([c, t, d]) =>
        <div key={t} className={`card ${c}`}><h2 className="text-xl">{t}</h2><p>{d}</p></div>)}
    </section></>
}

function Create() {
  const [step, setStep] = useState(0), [title, setTitle] = useState(''), [difficulty, setDifficulty] = useState('Mixed')
  const [picked, setPicked] = useState<string[]>([]), [count, setCount] = useState({ mcq: 3, output: 2, coding: 1 })
  const [qs, setQs] = useState<Q[]>([]), [link, setLink] = useState(''), [msg, setMsg] = useState('')
  const pool = (t: Q['type']) => bank.filter(q => q.type === t && picked.includes(q.topic) && (difficulty === 'Mixed' || q.difficulty === difficulty))
  const edit = (i: number, p: Partial<Q>) => setQs(qs.map((q, j) => j === i ? { ...q, ...p } : q))
  const blank = (type: Q['type']): Q => ({ type, topic: picked[0] ?? 'General', difficulty: 'Medium', prompt: '', answer: '', explanation: '', marks: 1, ...(type === 'mcq' ? { options: ['', ''] } : type === 'output' ? { code: '' } : { marks: 5, tests: [{ input: '', output: '' }] }) })
  const generate = () => { setQs([...shuffle(pool('mcq')).slice(0, count.mcq).map(q => ({ ...q, options: shuffle(q.options!) })), ...shuffle(pool('output')).slice(0, count.output), ...shuffle(pool('coding')).slice(0, Math.min(count.coding, 5))]); setStep(3) }
  const publish = async () => {
    const bad = qs.findIndex(q => !q.prompt.trim() || (q.type === 'coding' ? q.tests!.some(t => !t.output.trim()) : !q.answer.trim()) || (q.type === 'mcq' && !q.options!.includes(q.answer)))
    if (bad >= 0) return setMsg(`Complete question ${bad + 1}. A multiple choice answer must match an option, and every test needs an expected output.`)
    setMsg(''); setLink(`${location.origin}/test#${await encode({ title, difficulty, questions: qs })}`)
  }
  if (link) return <div className="card mint"><h1 className="text-3xl">Your assessment is ready!</h1><p className="my-4 break-all">{link}</p>
    <button className="btn mr-3" onClick={() => navigator.clipboard.writeText(link).then(() => setMsg('Link copied.'))}><Copy size={18} />Copy link</button>
    <a className="btn soft" href={link}>Open assessment</a><p role="status">{msg}</p></div>
  return <div className="space-y-4">
    <progress className="w-full accent-pink-300" max={4} value={step + 1} />
    <h1 className="text-3xl">{['Name your assessment', 'Choose topics', 'How many questions?', 'Review and edit'][step]}</h1>
    {step === 0 && <div className="card blue space-y-3"><input className="field" placeholder="Title" maxLength={120} value={title} onChange={e => setTitle(e.target.value)} />
      <select className="field" value={difficulty} onChange={e => setDifficulty(e.target.value)}>{['Easy', 'Medium', 'Hard', 'Mixed'].map(d => <option key={d}>{d}</option>)}</select></div>}
    {step === 1 && <div className="flex flex-wrap gap-3">{topics.map(t => <button key={t} aria-pressed={picked.includes(t)} className={`card ${picked.includes(t) ? 'pink ring-2 ring-[#292638]' : 'bg-white'}`}
      onClick={() => setPicked(picked.includes(t) ? picked.filter(x => x !== t) : [...picked, t])}>{t}</button>)}</div>}
    {step === 2 && <div className="card lav space-y-3">{(['mcq', 'output', 'coding'] as const).map(t => <label key={t} className="block">{names[t]} ({pool(t).length} in the bank)
      <input className="field" type="number" min={0} max={pool(t).length} value={count[t]} onChange={e => setCount({ ...count, [t]: Math.max(0, Number(e.target.value)) })} /></label>)}
      <button className="btn soft" onClick={() => { setQs([]); setStep(3) }}>Write all questions myself</button></div>}
    {step === 3 && <>{qs.map((q, i) => <div key={i} className={`card space-y-2 ${q.type === 'mcq' ? 'pink' : 'blue'}`}>
      <div className="flex justify-between"><b>Question {i + 1}</b><button aria-label="Delete question" onClick={() => setQs(qs.filter((_, j) => j !== i))}><Trash2 /></button></div>
      <textarea className="field" placeholder="Question" value={q.prompt} onChange={e => edit(i, { prompt: e.target.value })} />
      {q.type === 'coding' ? <>{q.tests!.map((t, n) => <div key={n} className="grid gap-2 md:grid-cols-2">{(['input', 'output'] as const).map(k =>
        <textarea key={k} className="field font-mono" placeholder={`${n ? 'Hidden' : 'Sample'} ${k === 'input' ? 'input' : 'expected output'}`} value={t[k]} onChange={e => edit(i, { tests: q.tests!.map((x, j) => j === n ? { ...x, [k]: e.target.value } : x) })} />)}</div>)}
        {q.tests!.length < 5 && <button className="btn soft" onClick={() => edit(i, { tests: [...q.tests!, { input: '', output: '' }] })}>Add hidden test</button>}
        <textarea className="field font-mono" rows={4} placeholder="Reference solution (optional)" value={q.answer} onChange={e => edit(i, { answer: e.target.value })} /></> : q.type === 'output' ? <><textarea className="field font-mono" rows={4} placeholder="Python code" value={q.code} onChange={e => edit(i, { code: e.target.value })} />
        <textarea className="field font-mono" placeholder="Expected output" value={q.answer} onChange={e => edit(i, { answer: e.target.value })} /></>
        : <><textarea className="field" rows={4} placeholder="Options, one per line" value={q.options!.join('\n')} onChange={e => edit(i, { options: e.target.value.split('\n') })} />
          <input className="field" placeholder="Correct option (exact text)" value={q.answer} onChange={e => edit(i, { answer: e.target.value })} /></>}
      <input className="field" placeholder="Explanation (optional)" value={q.explanation} onChange={e => edit(i, { explanation: e.target.value })} /></div>)}
      <button className="btn soft mr-3" onClick={() => setQs([...qs, blank('mcq')])}><Plus size={18} />Add multiple choice</button>
      <button className="btn soft" onClick={() => setQs([...qs, blank('output')])}><Plus size={18} />Add output question</button>
      <button className="btn soft ml-3" onClick={() => setQs([...qs, blank('coding')])}><Plus size={18} />Add coding question</button></>}
    <p role="alert">{msg}</p>
    <div className="flex gap-3">{step > 0 && <button className="btn soft" onClick={() => setStep(step - 1)}>Back</button>}
      {step < 2 && <button className="btn" disabled={step === 0 ? !title.trim() : !picked.length} onClick={() => setStep(step + 1)}>Next</button>}
      {step === 2 && <button className="btn" onClick={generate}>Generate questions</button>}
      {step === 3 && <button className="btn" disabled={!qs.length} onClick={publish}>Publish Assessment</button>}</div>
  </div>
}

function Take() {
  const { hash } = useLocation()
  const [a, setA] = useState<any>(), [name, setName] = useState(''), [i, setI] = useState(-1), [ans, setAns] = useState<string[]>([])
  const [result, setResult] = useState<any>(), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false)
  useEffect(() => { decode(hash.slice(1)).then(setA).catch(() => setMsg('This link is incomplete or damaged. Ask for it again.')) }, [hash])
  if (!a) return <p>{msg || 'Loading…'}</p>
  if (result) {
    const score = +result.reduce((n: number, r: any) => n + r.awarded, 0).toFixed(2), total = result.reduce((n: number, r: any) => n + r.marks, 0)
    return <div className="space-y-4"><div className="card soft text-center"><p>{name}, {a.title}</p><h1 className="text-6xl">{Math.round(score / total * 100)}%</h1><p>{score} of {total} marks</p></div>
      {result.map((r: any, n: number) => <div key={n} className={`card ${r.awarded === r.marks ? 'mint' : 'pink'}`}><b>{n + 1}. {r.prompt}</b>{r.code && <pre className="code">{r.code}</pre>}
        <p>Your answer:</p><pre className="code">{r.given || 'Not answered'}</pre>{r.answer && <><p>{r.type === 'coding' ? 'Reference solution:' : 'Correct answer:'}</p><pre className="code">{r.answer}</pre></>}<p>{r.note}</p><p>{r.explanation}</p><p>{+r.awarded.toFixed(2)} of {r.marks} marks</p></div>)}</div>
  }
  if (i < 0) return <div className="card lav space-y-4"><h1 className="text-3xl">{a.title}</h1><p>{a.questions.length} questions. {a.difficulty} difficulty.</p>
    <input className="field" placeholder="Your name" maxLength={60} value={name} onChange={e => setName(e.target.value)} /><button className="btn" disabled={!name.trim()} onClick={() => setI(0)}>Start Assessment</button></div>
  const q = a.questions[i], set = (v: string) => { const n = [...ans]; n[i] = v; setAns(n) }
  const test = async () => {
    setBusy(true); setMsg('Running… the first run takes a few seconds.')
    try { const t = q.tests[0], r = await run(ans[i], t.input); setMsg(`${!r.err && r.out!.trimEnd() === t.output.trimEnd() ? 'Sample passed' : 'Sample failed'}\nOutput:\n${r.err ?? r.out}`) }
    catch (e) { setMsg((e as Error).message) } setBusy(false)
  }
  const submit = async () => {
    const left = a.questions.filter((_: any, n: number) => !ans[n]?.trim()).length
    if (!confirm(left ? `${left} unanswered. Submit anyway?` : 'Submit your answers?')) return
    setBusy(true); setMsg('Checking your answers…')
    try {
      const out = []
      for (const [n, x] of (a.questions as Q[]).entries()) {
        const given = ans[n] ?? ''
        if (x.type !== 'coding') { out.push({ ...x, given, awarded: norm(given) === norm(x.answer) ? x.marks : 0 }); continue }
        let passed = 0, error = ''
        if (given.trim()) for (const t of x.tests!) {
          const r = await run(given, t.input)
          if (r.err) error = r.err
          else if (r.out!.trimEnd() === t.output.trimEnd()) passed++
        }
        out.push({ ...x, given, awarded: x.marks * passed / x.tests!.length, note: `Passed ${passed} of ${x.tests!.length} tests. ${error}` })
      }
      setResult(out)
    } catch (e) { setMsg((e as Error).message) }
    setBusy(false)
  }
  return <div className="space-y-4"><progress className="w-full accent-pink-300" max={a.questions.length} value={i + 1} />
    <div className="flex flex-wrap gap-2">{a.questions.map((_: any, n: number) => <button key={n} disabled={busy} onClick={() => { setI(n); setMsg('') }} className={`size-9 rounded-full ${n === i ? 'bg-[#292638] text-white' : ans[n] ? 'mint' : 'blue'}`}>{n + 1}</button>)}</div>
    <div className="card bg-white space-y-4"><h2>Question {i + 1} of {a.questions.length}: {q.prompt}</h2>{q.code && <pre className="code">{q.code}</pre>}
      {q.type === 'mcq' ? q.options.map((o: string) => <button key={o} aria-pressed={ans[i] === o} className={`field text-left ${ans[i] === o ? '!bg-[#FFD6E7]' : ''}`} onClick={() => set(o)}>{o}</button>)
        : q.type === 'output' ? <textarea className="field font-mono" rows={5} placeholder="Type the exact output" value={ans[i] ?? ''} onChange={e => set(e.target.value)} />
        : <><pre className="code">{`Sample input:\n${q.tests[0].input}\n\nExpected output:\n${q.tests[0].output}`}</pre>
          <textarea key={i} className="field font-mono" rows={10} spellCheck={false} autoCapitalize="off" autoCorrect="off" placeholder="Write your Python program. Use input() with no prompt text, and print() the answer." value={ans[i] ?? ''} onChange={e => set(e.target.value)}
            onKeyDown={e => { if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); const t = e.currentTarget, p = t.selectionStart; t.setRangeText('    ', p, t.selectionEnd, 'end'); set(t.value) } }} />
          <button className="btn soft" disabled={busy || !ans[i]} onClick={test}>Run sample</button></>}</div>
    <p role="alert" className="whitespace-pre-wrap">{msg}</p><div className="flex gap-3"><button className="btn soft" disabled={!i || busy} onClick={() => { setI(i - 1); setMsg('') }}>Previous</button>
      {i < a.questions.length - 1 ? <button className="btn" disabled={busy} onClick={() => { setI(i + 1); setMsg('') }}>Next</button> : <button className="btn" disabled={busy} onClick={submit}>Submit assessment</button>}</div></div>
}

createRoot(document.getElementById('root')!).render(<BrowserRouter>
  <nav className="mx-auto flex max-w-4xl items-center justify-between p-4"><Link to="/" className="text-2xl font-extrabold">PyAssess</Link><Link className="btn soft" to="/create">Create</Link></nav>
  <main className="mx-auto max-w-4xl p-4"><Routes><Route path="/" element={<Home />} /><Route path="/create" element={<Create />} /><Route path="/test" element={<Take />} /></Routes></main>
</BrowserRouter>)
