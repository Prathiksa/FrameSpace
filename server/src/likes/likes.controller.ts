import { Controller, Delete, HttpCode, HttpStatus, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { AuthUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { LikesService } from './likes.service';

@Controller('photos')
@UseGuards(JwtAuthGuard)
export class LikesController {
  constructor(private readonly likesService: LikesService) {}

  @Post(':id/like')
  @HttpCode(HttpStatus.OK)
  like(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) photoId: number) {
    return this.likesService.like(user.id, photoId);
  }

  @Delete(':id/like')
  unlike(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) photoId: number) {
    return this.likesService.unlike(user.id, photoId);
  }
}
