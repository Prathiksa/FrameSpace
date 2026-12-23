import { Controller, Delete, HttpCode, HttpStatus, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { AuthUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { FollowsService } from './follows.service';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class FollowsController {
  constructor(private readonly followsService: FollowsService) {}

  @Post(':id/follow')
  @HttpCode(HttpStatus.OK)
  follow(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) targetId: number) {
    return this.followsService.follow(user.id, targetId);
  }

  @Delete(':id/follow')
  unfollow(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) targetId: number) {
    return this.followsService.unfollow(user.id, targetId);
  }
}
