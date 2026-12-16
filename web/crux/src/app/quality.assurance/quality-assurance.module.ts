import { Module } from '@nestjs/common'
import QualityAssuranceController from './quality-assurance.http.controller'
import QualityAssuranceService from './quality-assurance.service'

@Module({
  imports: [],
  exports: [],
  controllers: [QualityAssuranceController],
  providers: [QualityAssuranceService],
})
export default class QualityAssuranceModule {}
