import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ListingsController } from './listings.controller';
import { ListingsService } from './listings.service';
import { Listing } from '../../database/entities/listing.entity';
import { ListingDisplayMap } from '../../database/entities/listing-display-map.entity';
import { WebsocketModule } from '../websocket/websocket.module';
import { UploadModule } from '../upload/upload.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Listing, ListingDisplayMap]),
    forwardRef(() => WebsocketModule),
    UploadModule,
  ],
  controllers: [ListingsController],
  providers: [ListingsService],
  exports: [ListingsService],
})
export class ListingsModule {}
