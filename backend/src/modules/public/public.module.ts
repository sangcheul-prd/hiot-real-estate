import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PublicController } from './public.controller';
import { PublicService } from './public.service';
import { Tenant } from '../../database/entities/tenant.entity';
import { DisplaySetting } from '../../database/entities/display-setting.entity';
import { ListingDisplayMap } from '../../database/entities/listing-display-map.entity';
import { Listing } from '../../database/entities/listing.entity';
import { AdminContent } from '../../database/entities/admin-content.entity';
import { AdminVideo } from '../../database/entities/admin-video.entity';
import { User } from '../../database/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Tenant, DisplaySetting, ListingDisplayMap, Listing, AdminContent, AdminVideo, User])],
  controllers: [PublicController],
  providers: [PublicService],
})
export class PublicModule {}
