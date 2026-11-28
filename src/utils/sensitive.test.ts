import { describe, expect, it } from 'vitest'
import { redactBody, redactSensitive } from './sensitive'

describe('redactSensitive', () => {
  it('masks password fields and keeps the rest', () => {
    expect(redactSensitive({ userName: 'admin', password: 'Secret1!', nested: { refreshToken: 'abc' } })).toEqual({
      userName: 'admin',
      password: '***',
      nested: { refreshToken: '***' }
    })
  })

  it('masks form bodies', () => {
    expect(redactBody('username=admin&password=Secret1!&code=1')).toBe('username=admin&password=***&code=1')
  })
})
