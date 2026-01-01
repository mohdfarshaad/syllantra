import {
  ExecutionContext,
  Injectable,
  NotFoundException,
  PipeTransform,
} from '@nestjs/common';
import { OrganizationsService } from './organizations.service';
import { RequestWithUser } from '../../shared/decorators/current-user.decorator';

@Injectable()
export class OrganizationDataPipe implements PipeTransform {
  constructor(private readonly orgService: OrganizationsService) {}

  async transform(ctx: ExecutionContext) {
    const request = ctx.switchToHttp().getRequest<RequestWithUser>();

    const orgId = request.user?.organizationId;

    if (!orgId) {
      throw new NotFoundException('Organization context not found');
    }

    const organization = await this.orgService.findOneWithRelations(orgId);

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }
    return organization;
  }
}
