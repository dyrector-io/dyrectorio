import { CallHandler, ExecutionContext } from '@nestjs/common'
import { EMPTY } from 'rxjs'
import { httpOnlyGuard, httpOnlyInterceptor } from './http-only'

const contextOf = (type: string) => ({ getType: () => type }) as ExecutionContext

describe('http only enhancers', () => {
  it('should delegate to the guard only for http', () => {
    const canActivate = jest.fn(() => false)
    const guard = httpOnlyGuard({ canActivate })

    expect(guard.canActivate(contextOf('ws'))).toBe(true)
    expect(canActivate).not.toHaveBeenCalled()

    expect(guard.canActivate(contextOf('http'))).toBe(false)
    expect(canActivate).toHaveBeenCalledTimes(1)
  })

  it('should delegate to the interceptor only for http', async () => {
    const intercept = jest.fn(() => EMPTY)
    const handle = jest.fn(() => EMPTY)
    const interceptor = httpOnlyInterceptor({ intercept })
    const next: CallHandler = { handle }

    await interceptor.intercept(contextOf('ws'), next)
    expect(intercept).not.toHaveBeenCalled()
    expect(handle).toHaveBeenCalledTimes(1)

    await interceptor.intercept(contextOf('http'), next)
    expect(intercept).toHaveBeenCalledTimes(1)
    expect(handle).toHaveBeenCalledTimes(1)
  })
})
