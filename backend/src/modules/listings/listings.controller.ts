import { Controller, Get, Post, Put, Delete, Patch, Body, Param, Query, UseGuards, Req } from '@nestjs/common';
import { Request } from 'express';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ListingsService } from './listings.service';
import { CreateListingDto } from './dto/create-listing.dto';
import { UpdateListingDto } from './dto/update-listing.dto';
import { FilterListingDto } from './dto/filter-listing.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../../database/entities/user.entity';

@ApiTags('Listings')
@Controller('listings')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ListingsController {
  constructor(private readonly listingsService: ListingsService) {}

  @Post()
  @ApiOperation({ summary: '정보 생성' })
  create(@CurrentUser() user: User, @Body() createListingDto: CreateListingDto) {
    return this.listingsService.create(user.tenantId, createListingDto);
  }

  @Get()
  @ApiOperation({ summary: '정보 목록 조회' })
  findAll(@CurrentUser() user: User, @Query() filterDto: FilterListingDto, @Req() req: Request) {
    // 원본 쿼리 파라미터를 우선적으로 사용하여 변환
    const rawIsActive = req.query.isActive;
    if (rawIsActive !== undefined) {
      const isActiveStr = String(rawIsActive).toLowerCase().trim();
      if (isActiveStr === 'true' || isActiveStr === '1') {
        (filterDto as any).isActive = true;
      } else if (isActiveStr === 'false' || isActiveStr === '0') {
        (filterDto as any).isActive = false;
      } else {
        (filterDto as any).isActive = undefined;
      }
    } else if (filterDto.isActive !== undefined && typeof filterDto.isActive === 'string') {
      const isActiveStr = (filterDto.isActive as string).toLowerCase().trim();
      if (isActiveStr === 'true' || isActiveStr === '1') {
        (filterDto as any).isActive = true;
      } else if (isActiveStr === 'false' || isActiveStr === '0') {
        (filterDto as any).isActive = false;
      } else {
        (filterDto as any).isActive = undefined;
      }
    }
    
    return this.listingsService.findAll(user.tenantId, filterDto);
  }

  @Get(':id')
  @ApiOperation({ summary: '정보 상세 조회' })
  findOne(@Param('id') id: string, @CurrentUser() user: User) {
    return this.listingsService.findOne(id, user.tenantId);
  }

  @Put(':id')
  @ApiOperation({ summary: '정보 수정' })
  update(
    @Param('id') id: string,
    @CurrentUser() user: User,
    @Body() updateListingDto: UpdateListingDto,
  ) {
    return this.listingsService.update(id, user.tenantId, updateListingDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '정보 삭제' })
  remove(@Param('id') id: string, @CurrentUser() user: User) {
    return this.listingsService.remove(id, user.tenantId);
  }

  @Patch(':id/toggle-active')
  @ApiOperation({ summary: '정보 활성화/비활성화' })
  toggleActive(
    @Param('id') id: string,
    @CurrentUser() user: User,
    @Body('isActive') isActive: boolean,
  ) {
    return this.listingsService.toggleActive(id, user.tenantId, isActive);
  }
}
