import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PublicService } from './public.service';

@ApiTags('Public')
@Controller('public')
export class PublicController {
  constructor(private readonly publicService: PublicService) {}

  @Get('display/:tenantId')
  @ApiOperation({ summary: '공개 디스플레이 데이터 조회' })
  getDisplayData(@Param('tenantId') tenantId: string) {
    return this.publicService.getDisplayData(tenantId);
  }

  @Get('listings/:id')
  @ApiOperation({ summary: '공개 정보 상세 조회' })
  getListingDetail(@Param('id') id: string) {
    return this.publicService.getListingDetail(id);
  }

  @Get('tenants')
  @ApiOperation({ summary: '활성 계정 목록 조회 (회원가입용)' })
  getActiveTenants() {
    return this.publicService.getActiveTenants();
  }
}
