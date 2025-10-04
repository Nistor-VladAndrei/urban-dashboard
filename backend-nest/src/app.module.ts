import { Module } from '@nestjs/common';
import { HttpModule } from './common/http.module';
import { AirController } from './air/air.controller';
import { TempController } from './temp/temp.controller';
import { VegetationController } from './vegetation/vegetation.controller';

@Module({
  imports: [HttpModule],
  controllers: [AirController, TempController, VegetationController],
})
export class AppModule {}