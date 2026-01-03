import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/core/prisma/prisma.service';
import { CreateOrganizationDto } from './dto/create-organization-dto';
import { Organization, OrgType } from '@prisma/client';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { UsersService } from '@/core/users/users.service';
import { CloudinaryService } from '@/core/cloudinary/cloudinary.service';

@Injectable()
export class OrganizationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly userService: UsersService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  async createOrganization(
    createOrganizationDto: CreateOrganizationDto,
  ): Promise<Organization> {
    const organization = await this.prisma.organization.create({
      data: {
        ...createOrganizationDto,
      },
    });

    return organization;
  }

  async getAllOrganizations(page = 1, limit = 10, type: OrgType) {
    const skip = (page - 1) * limit;

    const [organizations, total] = await Promise.all([
      this.prisma.organization.findMany({
        where: { type: type },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.organization.count(),
    ]);

    return {
      organizations,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getOrganizationsById(id: string) {
    const organization = await this.prisma.organization.findUnique({
      where: { id },
    });

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    return organization;
  }

  async updateOrganization(
    id: string,
    updateOrganizationDto: UpdateOrganizationDto,
  ) {
    const organization = await this.prisma.organization.findUnique({
      where: { id },
    });

    if (!organization) throw new NotFoundException('Organization not found');

    return this.prisma.organization.update({
      where: { id },
      data: { ...updateOrganizationDto },
    });
  }

  async deleteOrganization(id: string) {
    const organization = await this.prisma.organization.findUnique({
      where: { id },
    });

    if (!organization) throw new NotFoundException('Organization not found');

    await this.prisma.organization.delete({ where: { id } });

    return { message: 'Organization deleted successfully' };
  }

  async findOneWithRelations(orgId: string) {
    return await this.prisma.organization.findUnique({
      where: { id: orgId },
      include: {
        users: {
          where: { role: { in: ['ORG_ADMIN', 'TEACHER'] } },
        },
        classDivisions: true,
        subjects: true,
      },
    });
  }
}
