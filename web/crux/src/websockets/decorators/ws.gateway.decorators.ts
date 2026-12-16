import { CanActivate, ExceptionFilter, NestInterceptor, UseFilters, UseGuards, UseInterceptors } from '@nestjs/common'
import AuditLoggerInterceptor from 'src/app/audit.logger/audit.logger.interceptor'
import JwtAuthGuard from 'src/app/token/jwt-auth.guard'
import WsExceptionFilter from 'src/filters/ws.exception-filter'

/* eslint-disable @typescript-eslint/no-unsafe-function-type */
export const UseGlobalWsFilters = (...filters: (ExceptionFilter | Function)[]) =>
  UseFilters(WsExceptionFilter, ...filters)

/* eslint-disable @typescript-eslint/no-unsafe-function-type */
export const UseGlobalWsGuards = (...guards: (CanActivate | Function)[]) => UseGuards(JwtAuthGuard, ...guards)

/* eslint-disable @typescript-eslint/no-unsafe-function-type */
export const UseGlobalWsInterceptors = (...interceptors: (NestInterceptor | Function)[]) =>
  UseInterceptors(AuditLoggerInterceptor, ...interceptors)
