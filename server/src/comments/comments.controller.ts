import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { AuthUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../common/guards/optional-jwt-auth.guard';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';

@Controller()
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @UseGuards(OptionalJwtAuthGuard)
  @Get('photos/:id/comments')
  list(@Param('id', ParseIntPipe) photoId: number, @CurrentUser() user?: AuthUser) {
    return this.commentsService.listByPhoto(photoId, user?.id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('photos/:id/comments')
  create(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) photoId: number,
    @Body() dto: CreateCommentDto,
  ) {
    return this.commentsService.create(user.id, photoId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('comments/:id')
  remove(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) commentId: number) {
    return this.commentsService.remove(commentId, user.id, user.role);
  }
}
