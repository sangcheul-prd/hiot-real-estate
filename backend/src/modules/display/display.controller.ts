import { Controller, Get, Put, Patch, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { DisplayService } from './display.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../../database/entities/user.entity';

@ApiTags('Display')
@Controller('display')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class DisplayController {
  constructor(private readonly displayService: DisplayService) {}

  @Get('settings')
  @ApiOperation({ summary: '디스플레이 설정 조회' })
  getSettings(@CurrentUser() user: User) {
    return this.displayService.getSettings(user.tenantId);
  }

  @Put('settings')
  @ApiOperation({ summary: '디스플레이 설정 수정' })
  updateSettings(@CurrentUser() user: User, @Body() updateData: any) {
    return this.displayService.updateSettings(user.tenantId, updateData);
  }

  @Get('listings')
  @ApiOperation({ summary: '디스플레이 정보 목록' })
  getDisplayListings(@CurrentUser() user: User) {
    // 관리 페이지에서는 숨겨진 정보도 포함하여 반환
    return this.displayService.getDisplayListings(user.tenantId, true);
  }

  @Put('listings/reorder')
  @ApiOperation({ summary: '정보 순서 변경' })
  reorderListings(@CurrentUser() user: User, @Body('orders') orders: any[]) {
    return this.displayService.reorderListings(user.tenantId, orders);
  }

  @Patch('listings/:listingId/visibility')
  @ApiOperation({ summary: '정보 가시성 변경' })
  toggleVisibility(
    @Param('listingId') listingId: string,
    @CurrentUser() user: User,
    @Body('isVisible') isVisible: boolean,
  ) {
    return this.displayService.toggleVisibility(user.tenantId, listingId, isVisible);
  }
}
