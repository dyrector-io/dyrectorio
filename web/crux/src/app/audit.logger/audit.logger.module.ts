import { Module } from '@nestjs/common'
import TeamRepository from '../team/team.repository'
import AuditLoggerInterceptor from './audit.logger.interceptor'
import AuditLoggerService from './audit.logger.service'

@Module({
  imports: [],
  exports: [AuditLoggerService],
  controllers: [],
  providers: [TeamRepository, AuditLoggerService, AuditLoggerInterceptor],
})
export default class AuditLoggerModule {}
