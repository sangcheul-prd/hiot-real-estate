import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tenant } from '../../database/entities/tenant.entity';
import { DisplaySetting } from '../../database/entities/display-setting.entity';
import { ListingDisplayMap } from '../../database/entities/listing-display-map.entity';
import { Listing } from '../../database/entities/listing.entity';
import { AdminContent } from '../../database/entities/admin-content.entity';
import { AdminVideo } from '../../database/entities/admin-video.entity';
import { User } from '../../database/entities/user.entity';

@Injectable()
export class PublicService {
  constructor(
    @InjectRepository(Tenant)
    private tenantRepository: Repository<Tenant>,
    @InjectRepository(DisplaySetting)
    private displaySettingRepository: Repository<DisplaySetting>,
    @InjectRepository(ListingDisplayMap)
    private displayMapRepository: Repository<ListingDisplayMap>,
    @InjectRepository(Listing)
    private listingRepository: Repository<Listing>,
    @InjectRepository(AdminContent)
    private adminContentRepository: Repository<AdminContent>,
    @InjectRepository(AdminVideo)
    private adminVideoRepository: Repository<AdminVideo>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async getDisplayData(tenantId: string) {
    const tenant = await this.tenantRepository
      .createQueryBuilder('tenant')
      .select([
        'tenant.id',
        'tenant.name',
        'tenant.phone',
        'tenant.businessName',
        'tenant.logoUrl',
        'tenant.isActive',
      ])
      .where('tenant.id = :id', { id: tenantId })
      .andWhere('tenant.isActive = :isActive', { isActive: true })
      .getOne();

    if (!tenant) {
      throw new NotFoundException('계정을 찾을 수 없습니다.');
    }

    let settings = await this.displaySettingRepository.findOne({
      where: { tenantId },
    });

    if (!settings) {
      settings = this.displaySettingRepository.create({ tenantId });
      settings = await this.displaySettingRepository.save(settings);
    }

    // 먼저 모든 활성 정보 확인
    const allActiveListings = await this.listingRepository.find({
      where: { tenantId, isActive: true },
    });

    // display_map에 등록된 정보 확인
    const existingMaps = await this.displayMapRepository.find({
      where: { tenantId },
      relations: ['listing'],
    });

    const existingListingIds = new Set(
      existingMaps
        .filter(map => map.listing !== null)
        .map(map => map.listing.id)
    );

    // display_map에 없는 활성 정보들을 자동 추가
    const missingListings = allActiveListings.filter(
      listing => !existingListingIds.has(listing.id)
    );

    if (missingListings.length > 0) {
      const maxOrder = existingMaps.length > 0
        ? Math.max(...existingMaps.map(map => map.displayOrder || 0))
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
    }

    // ============================================
    // 정보 정렬 및 조회
    // ============================================
    // displayOrder ASC로 정렬하여 가져옴
    // 프론트엔드에서 CSS Grid의 row-major order로 배치됨:
    //   - displayOrder가 작을수록 먼저 표시 (왼쪽 위부터)
    //   - 예: 3x2 그리드에서 displayOrder 0~5가 순서대로 배치
    const maps = await this.displayMapRepository
      .createQueryBuilder('map')
      .leftJoin('map.listing', 'listing')
      .addSelect([
        'listing.id',
        'listing.tenantId',
        'listing.title',
        'listing.description',
        'listing.propertyType',
        'listing.transactionType',
        'listing.salePrice',
        'listing.deposit',
        'listing.monthlyRent',
        'listing.maintenanceFee',
        'listing.areaSqm',
        'listing.areaPyeong',
        'listing.supplyAreaSqm',
        'listing.address',
        'listing.addressDetail',
        'listing.floor',
        'listing.totalFloors',
        'listing.latitude',
        'listing.longitude',
        'listing.mediaType',
        'listing.mediaUrl',
        'listing.thumbnailUrl',
        'listing.additionalImages',
        'listing.options',
        'listing.isActive',
        'listing.createdAt',
        'listing.updatedAt',
      ])
      .where('map.tenantId = :tenantId', { tenantId })
      .andWhere('map.isVisible = :isVisible', { isVisible: true })
      .andWhere('listing.isActive = :isActive', { isActive: true })
      .andWhere('listing.id IS NOT NULL')
      .orderBy('map.displayOrder', 'ASC') // displayOrder 오름차순 정렬
      .getMany();

    // listing이 null인 경우 필터링
    const listings = maps
      .filter(map => map.listing !== null)
      .map((map) => ({
        ...map.listing,
        displayOrder: map.displayOrder,
      }));

    // 관리자 콘텐츠 조회 (tenantId로 관리자 찾기)
    let adminContent = null;
    const adminUser = await this.userRepository
      .createQueryBuilder('user')
      .select(['user.id'])
      .where('user.tenantId = :tenantId', { tenantId })
      .andWhere('user.role IN (:...roles)', { roles: ['TENANT_ADMIN', 'SUPER_ADMIN'] })
      .andWhere('user.isActive = :isActive', { isActive: true })
      .orderBy('user.createdAt', 'ASC')
      .limit(1)
      .getOne();

    if (adminUser) {
      // 이미지 조회
      const images = await this.adminContentRepository
        .createQueryBuilder('content')
        .select([
          'content.id',
          'content.imageUrl',
          'content.displayOrder',
        ])
        .where('content.userId = :userId', { userId: adminUser.id })
        .orderBy('content.displayOrder', 'ASC')
        .getMany();

      // 유튜브 링크 조회
      const video = await this.adminVideoRepository
        .createQueryBuilder('video')
        .select([
          'video.id',
          'video.youtubeUrl',
        ])
        .where('video.userId = :userId', { userId: adminUser.id })
        .getOne();

      adminContent = {
        images: images.length > 0 ? images : null,
        video: video || null,
      };
    }

    return {
      tenant: {
        id: tenant.id,
        businessName: tenant.businessName,
        logoUrl: tenant.logoUrl,
        phone: tenant.phone,
      },
      settings,
      listings,
      adminContent,
    };
  }

  async getListingDetail(id: string) {
    const listing = await this.listingRepository.findOne({
      where: { id, isActive: true },
      select: ['id', 'tenantId', 'title', 'description', 'propertyType', 'transactionType', 'salePrice', 'deposit', 'monthlyRent', 'maintenanceFee', 'areaSqm', 'areaPyeong', 'supplyAreaSqm', 'address', 'addressDetail', 'floor', 'totalFloors', 'latitude', 'longitude', 'mediaType', 'mediaUrl', 'thumbnailUrl', 'additionalImages', 'options', 'isActive', 'createdAt', 'updatedAt'],
    });

    if (!listing) {
      throw new NotFoundException('정보를 찾을 수 없습니다.');
    }

    // tenant 별도 조회 (email 필드 제외)
    let tenant = null;
    if (listing.tenantId) {
      tenant = await this.tenantRepository
        .createQueryBuilder('tenant')
        .select([
          'tenant.id',
          'tenant.businessName',
          'tenant.logoUrl',
          'tenant.phone',
        ])
        .where('tenant.id = :id', { id: listing.tenantId })
        .getOne();
    }

    // Tenant 정보 포함하여 반환
    return {
      ...listing,
      tenant: tenant ? {
        id: tenant.id,
        businessName: tenant.businessName,
        logoUrl: tenant.logoUrl,
        phone: tenant.phone,
      } : null,
    };
  }

  async getActiveTenants() {
    const tenants = await this.tenantRepository.find({
      where: { isActive: true },
      select: ['id', 'name', 'businessName', 'phone'],
      order: { businessName: 'ASC', name: 'ASC' },
    });

    return tenants.map(tenant => ({
      id: tenant.id,
      name: tenant.businessName || tenant.name,
      phone: tenant.phone,
    }));
  }
}
