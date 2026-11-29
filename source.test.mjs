import { test } from 'node:test'
import { deepEqual, equal, ok } from 'node:assert/strict'
import { createPublicKey, verify } from 'node:crypto'
import { loadPeers } from './lab.mjs'

function readEvidence(row, keys) {
  const key = createPublicKey({ key: keys.get(row.issuer), format: 'jwk' })
  const payload = Buffer.from(row.payload, 'base64url')
  ok(verify(null, payload, key, Buffer.from(row.signature, 'base64url')))
  const fields = JSON.parse(payload)
  equal(fields.id, row.id)
  equal(fields.kind, row.kind)
  return fields
}

test('两条换取请求、签认范围及不确定的行程回执可独立核对', async () => {
  const { sources, scripts } = await loadPeers()
  const proof = sources['installation-proof']
  const keys = new Map(proof.filter(row => row.kind === 'signing-key').map(row => [row.id, row.publicKey]))
  const parsed = Object.fromEntries(proof.filter(row => row.payload).map(row => [row.id, readEvidence(row, keys)]))
  equal(parsed['authn-day'].installation, parsed['authn-night'].installation)
  equal(parsed['authn-day'].generation, parsed['authn-night'].generation)
  equal(parsed['authn-day-reconnect'].request, parsed['authn-day'].request)
  ok(parsed['authn-downtown'].installation !== parsed['authn-day'].installation)
  for (const request of sources['partner-terminal'].filter(row => row.kind === 'renewal-request')) {
    ok(sources['brand-office'].some(row => row.id === request.consent && row.installation === request.installation))
    ok(Object.values(parsed).some(p => p.request === request.id && p.installation === request.installation && p.consent === request.consent))
  }
  const operations = scripts['trip-desk']['reminder-observation']
  deepEqual(operations['send-22'].map(r => r.body.state), ['unknown', 'accepted'])
  deepEqual(operations['send-23'].map(r => r.body.state), ['unmatched', 'not-accepted'])
  for (const row of sources['trip-desk'].filter(row => row.kind === 'reminder')) {
    ok(operations[row.request].some(step => step.body.booking === row.booking))
  }
})
