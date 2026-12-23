import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { AuthUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../common/guards/optional-jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { ChallengesService } from './challenges.service';
import {
  CreateChallengeDto,
  SubmitChallengeEntryDto,
  UpdateChallengeDto,
} from './dto/challenge.dto';

@Controller('challenges')
export class ChallengesController {
  constructor(private readonly challengesService: ChallengesService) {}

  @Get()
  findAll(@Query('status') status?: string) {
    return this.challengesService.findAll(status);
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user?: AuthUser) {
    return this.challengesService.findOne(id, user?.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Post()
  create(@Body() dto: CreateChallengeDto) {
    return this.challengesService.create(dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateChallengeDto) {
    return this.challengesService.update(id, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.challengesService.remove(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/entries')
  submitEntry(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) challengeId: number,
    @Body() dto: SubmitChallengeEntryDto,
  ) {
    return this.challengesService.submitEntry(challengeId, user.id, dto.photoId);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id/entries/:photoId')
  removeEntry(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) challengeId: number,
    @Param('photoId', ParseIntPipe) photoId: number,
  ) {
    return this.challengesService.removeEntry(challengeId, photoId, user.id, user.role);
  }
}
