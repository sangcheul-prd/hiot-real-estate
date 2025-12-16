import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { AdminContentService } from './admin-content.service';
import { CreateAdminContentDto } from './dto/create-admin-content.dto';
import { UpdateAdminContentDto } from './dto/update-admin-content.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { SuperAdminGuard } from '../auth/guards/super-admin.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('admin-content')
@UseGuards(JwtAuthGuard)
export class AdminContentController {
  constructor(private readonly adminContentService: AdminContentService) {}

  @Post()
  @UseGuards(SuperAdminGuard)
  async create(@Body() createDto: CreateAdminContentDto, @CurrentUser() user: any) {
    return this.adminContentService.create(createDto, user.id);
  }

  @Put(':userId')
  @UseGuards(SuperAdminGuard)
  async update(
    @Param('userId') userId: string,
    @Body() updateDto: UpdateAdminContentDto,
    @CurrentUser() user: any,
  ) {
    return this.adminContentService.update(userId, updateDto, user.id);
  }

  @Get(':userId')
  async findByUserId(@Param('userId') userId: string, @CurrentUser() user: any) {
    return this.adminContentService.findByUserId(userId, user.id);
  }

  @Delete(':userId')
  @UseGuards(SuperAdminGuard)
  async delete(@Param('userId') userId: string, @CurrentUser() user: any) {
    return this.adminContentService.delete(userId, user.id);
  }
}


