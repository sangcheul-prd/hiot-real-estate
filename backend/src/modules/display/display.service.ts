import { Injectable, NotFoundException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DisplaySetting } from '../../database/entities/display-setting.entity';
import { ListingDisplayMap } from '../../database/entities/listing-display-map.entity';
import { Listing } from '../../database/entities/listing.entity';
import { WebsocketGateway } from '../websocket/websocket.gateway';

@Injectable()
export class DisplayService {
  constructor(
    @InjectRepository(DisplaySetting)
    private displaySettingRepository: Repository<DisplaySetting>,
    @InjectRepository(ListingDisplayMap)
    private displayMapRepository: Repository<ListingDisplayMap>,
    @InjectRepository(Listing)
    private listingRepository: Repository<Listing>,
    @Inject(forwardRef(() => WebsocketGateway))
    private websocketGateway: WebsocketGateway,
  ) {}

  async getSettings(tenantId: string) {
    let settings = await this.displaySettingRepository.findOne({
      where: { tenantId },
    });

    if (!settings) {
      settings = this.displaySettingRepository.create({ tenantId });
      settings = await this.displaySettingRepository.save(settings);
    }

    return settings;
  }

  async updateSettings(tenantId: string, updateData: Partial<DisplaySetting>) {
    const settings = await this.getSettings(tenantId);
    Object.assign(settings, updateData);
    const updatedSettings = await this.displaySettingRepository.save(settings);

    // WebSocket 이벤트 발생
    this.websocketGateway.emitDisplayUpdated(tenantId, updatedSettings);

    return updatedSettings;
  }

  async getDisplayListings(tenantId: string, includeHidden: boolean = false) {
    const whereCondition: any = { tenantId };
    if (!includeHidden) {
      whereCondition.isVisible = true;
    }

    const maps = await this.displayMapRepository.find({
      where: whereCondition,
      relations: ['listing'],
      order: { displayOrder: 'ASC' },
    });

    // listing이 null인 경우 필터링
    const validMaps = maps.filter(map => map.listing !== null);
    
    // 정보가 있지만 display_map에 없는 경우 자동 추가
    const allListings = await this.listingRepository.find({
      where: { tenantId, isActive: true },
    });

    const existingListingIds = new Set(validMaps.map(map => map.listing.id));
    const missingListings = allListings.filter(listing => !existingListingIds.has(listing.id));

    if (missingListings.length > 0) {
      // 누락된 정보들을 display_map에 추가
      const maxOrder = validMaps.length > 0 
        ? Math.max(...validMaps.map(map => map.displayOrder))
        : -1;

      for (let i = 0; i < missingListings.length; i++) {
        const newMap = this.displayMapRepository.create({
          tenantId,
          listingId: missingListings[i].id,
          displayOrder: maxOrder + 1 + i,
          isVisible: true,
        });
        await this.displayMapRepository.save(newMap);
      }

      // 다시 조회
      const updatedMaps = await this.displayMapRepository.find({
        where: whereCondition,
        relations: ['listing'],
        order: { displayOrder: 'ASC' },
      });

      return updatedMaps
        .filter(map => map.listing !== null)
        .map(map => ({
          ...map.listing,
          displayOrder: map.displayOrder,
          isVisible: map.isVisible,
        }));
    }

    return validMaps.map(map => ({
      ...map.listing,
      displayOrder: map.displayOrder,
      isVisible: map.isVisible,
    }));
  }

  async reorderListings(tenantId: string, orders: Array<{ listingId: string; displayOrder: number }>) {
    // Unique 제약 조건을 피하기 위해 두 단계로 업데이트
    // 1단계: 모든 displayOrder를 임시 음수 값으로 변경
    const tempOffset = -1000000;
    for (let i = 0; i < orders.length; i++) {
      await this.displayMapRepository.update(
        { tenantId, listingId: orders[i].listingId },
        { displayOrder: tempOffset - i },
      );
    }

    // 2단계: 새로운 순서로 업데이트
    for (const { listingId, displayOrder } of orders) {
      await this.displayMapRepository.update(
        { tenantId, listingId },
        { displayOrder },
      );
    }

    // WebSocket 이벤트 발생 (모든 디스플레이 화면 새로고침)
    this.websocketGateway.emitDisplayUpdated(tenantId, { reordered: true });

    return { message: '순서가 업데이트되었습니다.' };
  }

  async toggleVisibility(tenantId: string, listingId: string, isVisible: boolean) {
    const map = await this.displayMapRepository.findOne({
      where: { tenantId, listingId },
    });

    if (!map) {
      throw new NotFoundException('정보를 찾을 수 없습니다.');
    }

    map.isVisible = isVisible;
    await this.displayMapRepository.save(map);

    // WebSocket 이벤트 발생 (모든 디스플레이 화면 새로고침)
    this.websocketGateway.emitDisplayUpdated(tenantId, { visibilityChanged: true });

    return { listingId, isVisible };
  }
}
