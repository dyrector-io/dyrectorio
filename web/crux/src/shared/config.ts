import { ConfigService } from '@nestjs/config'
import { PRODUCTION } from './const'

// eslint-disable-next-line import-x/prefer-default-export
export const productionEnvironment = (config: ConfigService): boolean => config.get<string>('NODE_ENV') === PRODUCTION
