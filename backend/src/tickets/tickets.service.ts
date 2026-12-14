import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { GetTicketsQueryDto } from './dto/get-tickets-query.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';

@Injectable()
export class TicketsService {
  constructor(private readonly prisma: PrismaService) { }

  async create(dto: CreateTicketDto) {
    const project = await this.prisma.project.findUnique({
      where: { id: dto.projectId },
    });

    if (!project) {
      throw new NotFoundException('Projekt o ID ${dto.projectId} nie istnieje.');
    }

    return this.prisma.ticket.create({
      data: dto,
      include: { project: true },
    });
  }

  async findAll(query: GetTicketsQueryDto) {
    const limit = query.limit ?? 20;
    const offset = query.offset ?? 0;

    const [items, total] = await Promise.all([
      this.prisma.ticket.findMany({
        skip: offset,
        take: limit,
        include: { project: true },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.ticket.count(),
    ]);

    return {
      data: items,
      total,
      count: items.length,
      offset,
      limit,
    };
  }

  async findOne(id: number) {
    const ticket = await this.prisma.ticket.findUnique({
      where: { id },
      include: { project: true },
    });

    if (!ticket) {
      throw new NotFoundException('Zadanie o ID ${id} nie istnieje.');
    }

    return ticket;
  }

  async update(id: number, dto: UpdateTicketDto) {
    await this.findOne(id);

    if (dto.projectId !== undefined) {
      const project = await this.prisma.project.findUnique({
        where: { id: dto.projectId },
      });

      if (!project) {
        throw new NotFoundException(
          'Projekt o ID ${dto.projectId} nie istnieje.',
        );
      }
    }

    return this.prisma.ticket.update({
      where: { id },
      data: dto,
      include: { project: true },
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.ticket.delete({ where: { id } });
  }
}
