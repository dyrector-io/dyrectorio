import { Module } from '@nestjs/common'
import HealthHttpController from './health.http.controller'
import HealthService from './health.service'

@Module({
  imports: [],
  exports: [],
  controllers: [HealthHttpController],
  providers: [HealthService],
})
export default class HealthModule {}
