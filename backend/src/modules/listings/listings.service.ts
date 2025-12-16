import { Injectable, NotFoundException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Listing } from '../../database/entities/listing.entity';
import { ListingDisplayMap } from '../../database/entities/listing-display-map.entity';
import { CreateListingDto } from './dto/create-listing.dto';
import { UpdateListingDto } from './dto/update-listing.dto';
import { FilterListingDto } from './dto/filter-listing.dto';
import { WebsocketGateway } from '../websocket/websocket.gateway';
import { UploadService } from '../upload/upload.service';

@Injectable()
export class ListingsService {
  constructor(
    @InjectRepository(Listing)
    private listingRepository: Repository<Listing>,
    @InjectRepository(ListingDisplayMap)
    private displayMapRepository: Repository<ListingDisplayMap>,
    @Inject(forwardRef(() => WebsocketGateway))
    private websocketGateway: WebsocketGateway,
    private uploadService: UploadService,
  ) {}

  async create(tenantId: string, createListingDto: CreateListingDto): Promise<Listing> {
    console.log('📝 정보 생성 요청:', { tenantId, ...createListingDto });
    
    // mediaUrl이 상대 경로인 경우 그대로 저장 (백엔드에서 정적 파일 서빙)
    // additionalImages 배열을 JSON 문자열로 변환
    const listingData: any = {
      ...createListingDto,
      tenantId,
    };
    
    // additionalImages가 배열인 경우 JSON 문자열로 변환
    if (Array.isArray(listingData.additionalImages)) {
      listingData.additionalImages = JSON.stringify(listingData.additionalImages);
    }

    const listing = this.listingRepository.create(listingData);

    try {
      const savedListing = await this.listingRepository.save(listing) as unknown as Listing;
      console.log('✅ 정보 저장 성공:', savedListing.id);


      // 디스플레이 맵에 자동 추가
      // 기존 display_order 목록 조회
      const existingOrders = await this.displayMapRepository
        .createQueryBuilder('map')
        .select('map.displayOrder', 'displayOrder')
        .where('map.tenantId = :tenantId', { tenantId })
        .orderBy('map.displayOrder', 'ASC')
        .getRawMany();

      // 사용 가능한 display_order 찾기 (0부터 시작하여 빈 자리 찾기)
      let newDisplayOrder = 0;
      const usedOrders = existingOrders.map((row: any) => row.displayOrder).filter((order: number) => order !== null && order !== undefined);
      
      // 0부터 시작하여 사용되지 않은 첫 번째 번호 찾기
      while (usedOrders.includes(newDisplayOrder)) {
        newDisplayOrder++;
      }

      const displayMap = this.displayMapRepository.create({
        tenantId,
        listingId: savedListing.id,
        displayOrder: newDisplayOrder,
        isVisible: true,
      });

      await this.displayMapRepository.save(displayMap);

      // WebSocket 이벤트 발생
      this.websocketGateway.emitListingCreated(tenantId, savedListing);

      return savedListing;
    } catch (error) {
      console.error('❌ 정보 저장 실패:', error);
      throw error;
    }
  }

  async findAll(tenantId: string, filterDto: FilterListingDto) {
    const {
      page = 1,
      limit = 20,
      propertyType,
      transactionType,
      isActive,
      search,
      minPrice,
      maxPrice,
      minArea,
      maxArea,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = filterDto;

    // isActive를 boolean으로 변환 (쿼리 파라미터는 문자열로 올 수 있음)
    let isActiveValue: boolean | undefined = undefined;
    if (isActive !== undefined && isActive !== null) {
      // 문자열인 경우
      if (typeof isActive === 'string') {
        const lowerValue = (isActive as string).toLowerCase().trim();
        if (lowerValue === 'true' || lowerValue === '1') {
          isActiveValue = true;
        } else if (lowerValue === 'false' || lowerValue === '0') {
          isActiveValue = false;
        } else {
          // 문자열이지만 'true'/'false'가 아닌 경우 undefined로 처리
          isActiveValue = undefined;
        }
      } 
      // boolean인 경우
      else if (typeof isActive === 'boolean') {
        isActiveValue = isActive;
      }
      // 숫자인 경우
      else if (typeof isActive === 'number') {
        isActiveValue = isActive !== 0;
      }
      // 그 외
      else {
        isActiveValue = Boolean(isActive);
      }
      console.log('🔍 isActive filter:', { original: isActive, type: typeof isActive, converted: isActiveValue });
    }

    const query = this.listingRepository
      .createQueryBuilder('listing')
      .select([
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
      .where('listing.tenantId = :tenantId', { tenantId });

    if (propertyType) {
      query.andWhere('listing.propertyType = :propertyType', { propertyType });
    }

    if (transactionType) {
      query.andWhere('listing.transactionType = :transactionType', { transactionType });
    }

    if (isActiveValue !== undefined) {
      console.log('✅ Applying isActive filter:', isActiveValue);
      query.andWhere('listing.isActive = :isActive', { isActive: isActiveValue });
    } else {
      console.log('⚠️ isActive filter not applied (undefined or invalid)');
    }

    if (search) {
      query.andWhere(
        '(listing.title ILIKE :search OR listing.address ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    // 가격 필터 (거래 유형에 따라 다른 필드 사용)
    if (filterDto.minPrice !== undefined || filterDto.maxPrice !== undefined) {
      if (transactionType === 'SALE') {
        // 매매: salePrice 기준
        if (filterDto.minPrice !== undefined) {
          query.andWhere('listing.salePrice >= :minPrice', { minPrice: filterDto.minPrice });
        }
        if (filterDto.maxPrice !== undefined) {
          query.andWhere('listing.salePrice <= :maxPrice', { maxPrice: filterDto.maxPrice });
        }
      } else if (transactionType === 'JEONSE') {
        // 전세: deposit 기준
        if (filterDto.minPrice !== undefined) {
          query.andWhere('listing.deposit >= :minPrice', { minPrice: filterDto.minPrice });
        }
        if (filterDto.maxPrice !== undefined) {
          query.andWhere('listing.deposit <= :maxPrice', { maxPrice: filterDto.maxPrice });
        }
      } else if (transactionType === 'MONTHLY_RENT' || transactionType === 'SHORT_RENT') {
        // 월세/단기임대: deposit 기준 (보증금)
        if (filterDto.minPrice !== undefined) {
          query.andWhere('listing.deposit >= :minPrice', { minPrice: filterDto.minPrice });
        }
        if (filterDto.maxPrice !== undefined) {
          query.andWhere('listing.deposit <= :maxPrice', { maxPrice: filterDto.maxPrice });
        }
      } else if (!transactionType) {
        // 거래 유형이 지정되지 않은 경우: 모든 가격 필드 고려
        const priceConditions: string[] = [];
        const priceParams: any = {};
        
        if (filterDto.minPrice !== undefined) {
          priceParams.minPrice = filterDto.minPrice;
          priceConditions.push(
            '(listing.salePrice >= :minPrice OR listing.deposit >= :minPrice)'
          );
        }
        if (filterDto.maxPrice !== undefined) {
          priceParams.maxPrice = filterDto.maxPrice;
          priceConditions.push(
            '(listing.salePrice <= :maxPrice OR listing.deposit <= :maxPrice)'
          );
        }
        
        if (priceConditions.length > 0) {
          query.andWhere(`(${priceConditions.join(' AND ')})`, priceParams);
        }
      }
    }

    // 면적 필터
    if (filterDto.minArea !== undefined) {
      query.andWhere('listing.areaSqm >= :minArea', { minArea: filterDto.minArea });
    }
    if (filterDto.maxArea !== undefined) {
      query.andWhere('listing.areaSqm <= :maxArea', { maxArea: filterDto.maxArea });
    }

    query.orderBy(`listing.${sortBy}`, sortOrder);

    const [items, total] = await query
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      items,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1,
      },
    };
  }

  async findOne(id: string, tenantId: string): Promise<Listing> {
    const listing = await this.listingRepository
      .createQueryBuilder('listing')
      .select([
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
      .where('listing.id = :id', { id })
      .andWhere('listing.tenantId = :tenantId', { tenantId })
      .getOne();

    if (!listing) {
      throw new NotFoundException('정보를 찾을 수 없습니다.');
    }

    return listing;
  }

  async update(id: string, tenantId: string, updateListingDto: UpdateListingDto): Promise<Listing> {
    const listing = await this.findOne(id, tenantId);

    Object.assign(listing, updateListingDto);
    const updatedListing = await this.listingRepository.save(listing);

    // WebSocket 이벤트 발생
    this.websocketGateway.emitListingUpdated(tenantId, updatedListing);

    return updatedListing;
  }

  async remove(id: string, tenantId: string): Promise<void> {
    const listing = await this.findOne(id, tenantId);
    const listingId = listing.id;
    await this.listingRepository.remove(listing);

    // WebSocket 이벤트 발생
    this.websocketGateway.emitListingDeleted(tenantId, listingId);
  }

  async toggleActive(id: string, tenantId: string, isActive: boolean): Promise<Listing> {
    const listing = await this.findOne(id, tenantId);
    listing.isActive = isActive;
    const updatedListing = await this.listingRepository.save(listing);
    
    // WebSocket 이벤트 발생
    this.websocketGateway.emitListingUpdated(tenantId, updatedListing);
    
    return updatedListing;
  }
}
