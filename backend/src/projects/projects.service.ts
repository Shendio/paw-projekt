import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project-dto';

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) { }

  async create(dto: CreateProjectDto) {
    try {
      return await this.prisma.project.create({
        data: {
          ...dto,
          code: dto.code.toUpperCase(),
        },
        include: { tickets: true },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Projekt o podanym kodzie już istnieje.');
      }
      throw error;
    }
  }

  async findAll() {
    return this.prisma.project.findMany({
      include: { tickets: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: {
        tickets: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!project) {
      throw new NotFoundException('Projekt o ID ${id} nie istnieje.');
    }

    return project;
  }

  async update(id: number, dto: UpdateProjectDto) {
    await this.findOne(id);

    try {
      return await this.prisma.project.update({
        where: { id },
        data: {
          ...dto,
          ...(dto.code ? { code: dto.code.toUpperCase() } : {}),
        },
        include: { tickets: true },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Projekt o podanym kodzie już istnieje.')
      }
      throw error;
    }
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.project.delete({ where: { id } });
  }

  async findTickets(id: number) {
    await this.findOne(id);
    return this.prisma.ticket.findMany({
      where: { projectId: id },
      orderBy: { createdAt: 'desc' },
    });
  }
}
