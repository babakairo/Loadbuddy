import { Module } from '@nestjs/common';
import { LoadsController } from './loads.controller';
import { LoadsService } from './loads.service';
import { LoadsRepository } from './loads.repository';

@Module({
  controllers: [LoadsController],
  providers: [LoadsService, LoadsRepository],
  exports: [LoadsService, LoadsRepository],
})
export class LoadsModule {}
