// Sends the "feed passed 15 minutes" alert to the parents' phones, also when the app is closed.
// It knows only push addresses, a time and a side. The diary itself never passes through here.
import { parse, payload, VAPID_PUBLIC } from './lib.js'
import { sendPush } from './push.js'

export default {
  async fetch(req, env) {
    const cors = { 'Access-Control-Allow-Origin': env.ORIGIN, Vary: 'Origin' }
    if (req.method !== 'POST') return new Response('yoman push', { headers: cors })
    if (req.headers.get('Origin') !== env.ORIGIN) return new Response(null, { status: 403, headers: cors })
    const job = parse(await req.text())
    if (!job) return new Response(null, { status: 400, headers: cors })
    // One timer per family, named by a hash only its members can compute.
    const res = await env.TIMER.get(env.TIMER.idFromName(job.key)).fetch('https://timer/', { method: 'POST', body: JSON.stringify(job) })
    return new Response(await res.text(), { headers: { ...cors, 'Content-Type': 'application/json' } })
  },
}

export class Timer {
  constructor(state, env) { this.store = state.storage; this.env = env }

  async fetch(req) {
    const job = await req.json()
    if (job.delay === null || (job.kind === 'feed' && (await this.store.get('sent')) === job.feed)) await this.store.delete(job.kind)
    else await this.store.put(job.kind, { at: Date.now() + job.delay, feed: job.feed, side: job.side, subs: job.subs })
    await this.arm()
    const gone = (await this.store.get('gone')) ?? [] // addresses the push service rejected; the app removes them
    if (gone.length) await this.store.delete('gone')
    return Response.json({ ok: true, gone })
  }

  async arm() {
    const times = (await Promise.all(['feed', 'test'].map((k) => this.store.get(k)))).filter(Boolean).map((j) => j.at)
    if (times.length) await this.store.setAlarm(Math.min(...times))
    else await this.store.deleteAlarm()
  }

  async alarm() {
    for (const kind of ['test', 'feed']) {
      const job = await this.store.get(kind)
      if (!job || job.at > Date.now()) continue
      // Clear first: a crash may lose an alert but never repeats it.
      await this.store.delete(kind)
      if (kind === 'feed') await this.store.put('sent', job.feed)
      const gone = []
      await Promise.all(job.subs.map(async (s) => {
        for (let i = 0; i < 2; i++) {
          let status = 0
          try { status = await sendPush(s, payload(kind, job.side), VAPID_PUBLIC, this.env.VAPID_PRIVATE_KEY) } catch (e) { console.error('push error', e.name) }
          if (status === 404 || status === 410) return gone.push(s.id)
          if (status >= 200 && status < 300) return
          if (status) console.error('push status', status)
          if (status >= 400 && status < 500 && status !== 429) return
        }
      }))
      if (gone.length) await this.store.put('gone', [...new Set([...((await this.store.get('gone')) ?? []), ...gone])].slice(-20))
    }
    await this.arm()
  }
}
