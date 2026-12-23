import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { AuthUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../common/guards/optional-jwt-auth.guard';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @UseGuards(OptionalJwtAuthGuard)
  @Get('featured')
  featured(@Query('limit') limit?: string, @CurrentUser() user?: AuthUser) {
    return this.usersService.getFeatured(Math.min(Number(limit) || 6, 20), user?.id);
  }

  @Get()
  search(
    @Query('q') q?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.usersService.searchUsers(q, Number(page) || 1, Math.min(Number(limit) || 12, 40));
  }

  @UseGuards(JwtAuthGuard)
  @Patch('me')
  updateMe(@CurrentUser() user: AuthUser, @Body() dto: UpdateProfileDto) {
    return this.usersService.updateProfile(user.id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('me/avatar')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  uploadAvatar(
    @CurrentUser() user: AuthUser,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.usersService.updateAvatar(user.id, file);
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Get(':username')
  getProfile(@Param('username') username: string, @CurrentUser() user?: AuthUser) {
    return this.usersService.getByUsername(username, user?.id);
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Get(':username/followers')
  followers(@Param('username') username: string, @CurrentUser() user?: AuthUser) {
    return this.usersService.getFollowers(username, user?.id);
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Get(':username/following')
  following(@Param('username') username: string, @CurrentUser() user?: AuthUser) {
    return this.usersService.getFollowing(username, user?.id);
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Get(':username/photos')
  photos(@Param('username') username: string, @CurrentUser() user?: AuthUser) {
    return this.usersService.getUserPhotos(username, user?.id);
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Get(':username/collections')
  collections(@Param('username') username: string, @CurrentUser() user?: AuthUser) {
    return this.usersService.getUserCollections(username, user?.id);
  }
}
