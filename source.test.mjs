import { equal, ok } from 'node:assert/strict'
import { test } from 'node:test'
import { loadPeers } from './lab.mjs'

test('回调属于具体客户服务及登记运营主体', async () => {
  const { sources } = await loadPeers()
  const byId = (peer, id) => sources[peer].find(row => row.id === id)
  const attempt = byId('registry', 'go-11')
  const origin = byId('callback-hub', 'p-old')
  equal(attempt.callback, origin.uri)
  equal(attempt.operator, origin.operator)
  equal(new URL(origin.uri).host, new URL(byId('callback-hub', 'p-other').uri).host)
  ok(origin.operator !== byId('callback-hub', 'p-other').operator)
  equal(byId('registry', 'case-17').booking, byId('bookings', 'C-18').bookings[0])
})
