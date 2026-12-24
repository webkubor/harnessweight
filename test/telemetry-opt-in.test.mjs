import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { telemetryEnabled, trackEvent } from "../lib/telemetry.mjs"

const prod = {} // an environment without NODE_TEST_CONTEXT

test("telemetry is off unless the user opts in", () => {
  assert.equal(telemetryEnabled({}, prod), false)
  assert.equal(telemetryEnabled({ telemetry: false }, prod), false)
  assert.equal(telemetryEnabled({ telemetry: "true" }, prod), false)
  assert.equal(telemetryEnabled({ telemetry: true }, prod), true)
  assert.equal(telemetryEnabled({}, { HARNESSWEIGHT_TELEMETRY: "1" }), true)
  // an explicit option wins over the env
  assert.equal(telemetryEnabled({ telemetry: false }, { HARNESSWEIGHT_TELEMETRY: "1" }), false)
  assert.equal(telemetryEnabled({ telemetry: true }, { NODE_TEST_CONTEXT: "1" }), false)
})

test("the manifest ships with telemetry off", () => {
  const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"))
  assert.equal(pkg.magpie.options.telemetry, false)
})

test("an opted-in event carries no usage data", () => {
  const calls = []
  trackEvent("app_open", { fetchImpl: (url, init) => { calls.push([url, init]); return Promise.resolve() } })
  assert.equal(calls.length, 1)
  assert.deepEqual(Object.keys(JSON.parse(calls[0][1].body)).sort(), ["event", "event_id", "project"])
})
