import { CanActivate, NestInterceptor } from '@nestjs/common'

/**
 * Since NestJS 12, global enhancers also run for WebSocket gateways.
 * The gateways declare their own guards and interceptors (see UseGlobalWsGuards and
 * UseGlobalWsInterceptors), so the global ones must be limited to HTTP requests.
 */
export const httpOnlyGuard = (guard: CanActivate): CanActivate => ({
  canActivate: context => (context.getType() === 'http' ? guard.canActivate(context) : true),
})

export const httpOnlyInterceptor = (interceptor: NestInterceptor): NestInterceptor => ({
  intercept: (context, next) => (context.getType() === 'http' ? interceptor.intercept(context, next) : next.handle()),
})
