import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ReportStatus, UserRole } from '@prisma/client';
import { AuthUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { AdminService } from './admin.service';
import {
  AdminUpdatePhotoDto,
  AdminUpdateReportDto,
  AdminUpdateUserDto,
} from './dto/admin-actions.dto';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('stats')
  stats() {
    return this.adminService.getStats();
  }

  @Get('users')
  listUsers(
    @Query('q') q?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.adminService.listUsers(q, Number(page) || 1, Math.min(Number(limit) || 20, 50));
  }

  @Patch('users/:id')
  updateUser(
    @Param('id', ParseIntPipe) targetId: number,
    @CurrentUser() admin: AuthUser,
    @Body() dto: AdminUpdateUserDto,
  ) {
    return this.adminService.updateUser(targetId, admin.id, dto);
  }

  @Get('photos')
  listPhotos(
    @Query('q') q?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.adminService.listPhotos(q, Number(page) || 1, Math.min(Number(limit) || 20, 50));
  }

  @Patch('photos/:id')
  updatePhoto(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AdminUpdatePhotoDto,
  ) {
    return this.adminService.updatePhoto(id, dto);
  }

  @Delete('photos/:id')
  deletePhoto(@Param('id', ParseIntPipe) id: number) {
    return this.adminService.deletePhoto(id);
  }

  @Get('reports')
  listReports(
    @Query('status') status?: ReportStatus,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.adminService.listReports(status, Number(page) || 1, Math.min(Number(limit) || 20, 50));
  }

  @Patch('reports/:id')
  updateReport(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AdminUpdateReportDto,
  ) {
    return this.adminService.updateReport(id, dto);
  }
}
