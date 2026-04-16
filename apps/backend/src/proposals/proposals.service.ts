import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProposalDto } from './dto/create-proposal.dto';
import { UpdateProposalDto } from './dto/update-proposal.dto';
import { ProposalStatus } from '@prisma/client';

@Injectable()
export class ProposalsService {
  constructor(private prisma: PrismaService) {}

  async create(authorId: string, dto: CreateProposalDto) {
    return this.prisma.proposal.create({
      data: { ...dto, authorId },
      include: { author: { select: { id: true, name: true, email: true } } },
    });
  }

  async findAll(params: {
    status?: ProposalStatus;
    authorId?: string;
    page?: number;
    limit?: number;
  }) {
    const { status, authorId, page = 1, limit = 20 } = params;
    const where = {
      ...(status && { status }),
      ...(authorId && { authorId }),
    };

    const [items, total] = await Promise.all([
      this.prisma.proposal.findMany({
        where,
        include: {
          author: { select: { id: true, name: true, avatar: true } },
          tags: { include: { tag: true } },
          _count: { select: { comments: true, attachments: true } },
        },
        orderBy: { updatedAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.proposal.count({ where }),
    ]);

    return { items, total, page, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: string) {
    const proposal = await this.prisma.proposal.findUnique({
      where: { id },
      include: {
        author: { select: { id: true, name: true, email: true, avatar: true } },
        comments: {
          include: { author: { select: { id: true, name: true, avatar: true } } },
          orderBy: { createdAt: 'desc' },
        },
        attachments: true,
        tags: { include: { tag: true } },
      },
    });
    if (!proposal) throw new NotFoundException('Proposal not found');
    return proposal;
  }

  async update(id: string, dto: UpdateProposalDto) {
    await this.findOne(id);
    return this.prisma.proposal.update({
      where: { id },
      data: dto,
      include: { author: { select: { id: true, name: true } } },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.proposal.delete({ where: { id } });
  }

  async reorder(items: { id: string; order: number }[]) {
    const updates = items.map((item) =>
      this.prisma.proposal.update({
        where: { id: item.id },
        data: { order: item.order },
      }),
    );
    return this.prisma.$transaction(updates);
  }

  async addComment(proposalId: string, authorId: string, content: string) {
    return this.prisma.comment.create({
      data: { content, proposalId, authorId },
      include: { author: { select: { id: true, name: true, avatar: true } } },
    });
  }
}
