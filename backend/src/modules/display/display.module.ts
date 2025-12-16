import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DisplayController } from './display.controller';
import { DisplayService } from './display.service';
import { DisplaySetting } from '../../database/entities/display-setting.entity';
import { ListingDisplayMap } from '../../database/entities/listing-display-map.entity';
import { Listing } from '../../database/entities/listing.entity';
import { WebsocketModule } from '../websocket/websocket.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([DisplaySetting, ListingDisplayMap, Listing]),
    forwardRef(() => WebsocketModule),
  ],
  controllers: [DisplayController],
  providers: [DisplayService],
  exports: [DisplayService],
})
export class DisplayModule {}
