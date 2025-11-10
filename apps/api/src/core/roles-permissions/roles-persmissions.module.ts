import { Module } from '@nestjs/common';
import { RolesPermissionsService } from './roles-persmissions.service';

@Module({
  providers: [RolesPermissionsService],
  exports: [RolesPermissionsService],
})
export class RolesPermissionsModule {}
