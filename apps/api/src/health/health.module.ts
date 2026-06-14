import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';

// PrismaService is provided globally via the @Global() PrismaModule.
@Module({
  controllers: [HealthController],
})
export class HealthModule {}
