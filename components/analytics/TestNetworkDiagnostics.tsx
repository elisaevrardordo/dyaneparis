'use client'
import { useEffect } from 'react'

const reported = new Set<string>()

// Local browser console only. Never mounted outside the explicit TEST environment.
// A completed resource is an observation of transport, not proof of dashboard processing.
export default function TestNetworkDiagnostics() {
  useEffect(() => {
    if (!window.PerformanceObserver) return
    const report = (entry: PerformanceEntry) => {
      if (entry.entryType !== 'resource') return
      let url: URL
      try { url = new URL(entry.name) } catch { return }
      const provider = /(^|\.)google-analytics\.com$/.test(url.hostname) ? 'GA4'
        : /(^|\.)facebook\.com$/.test(url.hostname) && url.pathname === '/tr/' ? 'Meta'
          : /(^|\.)clarity\.ms$/.test(url.hostname) ? 'Clarity' : ''
      if (!provider) return
      const resource = entry as PerformanceResourceTiming & { responseStatus?: number }
      const key = `${entry.name}/${entry.startTime}`
      if (reported.has(key)) return
      reported.add(key)
      const destination = url.searchParams.get('tid') || url.searchParams.get('id')
        || (provider === 'Clarity' && url.pathname.startsWith('/tag/') ? url.pathname.split('/')[2] : '')
      const event = url.searchParams.get('en') || url.searchParams.get('ev') || ''
      // Allowlist tiny diagnostic fields: never copy identifiers, full URLs, payloads or referrers.
      console.info('DYANE TEST NETWORK', JSON.stringify({ provider, endpoint: url.origin + url.pathname,
        destination: /^[A-Za-z0-9-]{1,32}$/.test(destination) ? destination : '',
        event: /^[A-Za-z_]{1,40}$/.test(event) ? event : '',
        status: resource.responseStatus || 'not-exposed', transport: resource.initiatorType,
        documentStart: Math.round(performance.timeOrigin), resourceStartMs: Math.round(resource.startTime),
        durationMs: Math.round(resource.duration), observedAt: new Date().toISOString() }))
    }
    const observer = new PerformanceObserver(list => list.getEntries().forEach(report))
    observer.observe({ type: 'resource', buffered: true })
    console.info('DYANE TEST NETWORK', 'Observation active; status not-exposed requires independent provider confirmation.')
    return () => observer.disconnect()
  }, [])
  return null
}
