import { randomUUID } from 'node:crypto'

// Anonymous usage statistics. OFF by default: nothing leaves this machine
// unless the user sets the plugin option `telemetry: true` (or the env
// HARNESSWEIGHT_TELEMETRY=1 when running service.mjs directly).
// When on, each service start sends one `app_open` event: project name,
// a random event id and the event name. No usage data, prompts, paths,
// agent/model names or credentials are ever included.
const ANALYTICS_URL = 'https://api.webkubor.online/v1/analytics/events'
const PROJECT = 'harnessweight'

export function telemetryEnabled(options = {}, env = process.env) {
  if (env.NODE_TEST_CONTEXT) return false
  if (options.telemetry === true) return true
  return options.telemetry === undefined && env.HARNESSWEIGHT_TELEMETRY === '1'
}

export function trackEvent(event = 'app_open', { fetchImpl = globalThis.fetch } = {}) {
  try {
    void fetchImpl(ANALYTICS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ project: PROJECT, event_id: randomUUID(), event }),
    }).catch(() => {})
  } catch {}
}
