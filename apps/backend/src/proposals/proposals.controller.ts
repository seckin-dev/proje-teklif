import {
  Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, Req,
} from '@nestjs/common';
import { ProposalsService } from './proposals.service';
import { CreateProposalDto } from './dto/create-proposal.dto';
import { UpdateProposalDto } from './dto/update-proposal.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ProposalStatus } from '@prisma/client';

@UseGuards(JwtAuthGuard)
@Controller('proposals')
export class ProposalsController {
  constructor(private proposalsService: ProposalsService) {}

  @Post()
  create(@Req() req: any, @Body() dto: CreateProposalDto) {
    return this.proposalsService.create(req.user.id, dto);
  }

  @Get()
  findAll(
    @Query('status') status?: ProposalStatus,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.proposalsService.findAll({
      status,
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 20,
    });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.proposalsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateProposalDto) {
    return this.proposalsService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.proposalsService.remove(id);
  }

  @Patch('reorder/batch')
  reorder(@Body() items: { id: string; order: number }[]) {
    return this.proposalsService.reorder(items);
  }

  @Post(':id/comments')
  addComment(
    @Param('id') id: string,
    @Req() req: any,
    @Body('content') content: string,
  ) {
    return this.proposalsService.addComment(id, req.user.id, content);
  }
}
