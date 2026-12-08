import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { AuthenticatedUser } from '@/shared/interfaces/authenticated-user';

export interface RequestWithUser extends Request {
  data?: string;
  user?: AuthenticatedUser;
  cookies?: Record<string, string | undefined>;
}

export const CurrentUser = createParamDecorator(
  (data: string, ctx: ExecutionContext): AuthenticatedUser => {
    const request = ctx.switchToHttp().getRequest<RequestWithUser>();
    return request.user as AuthenticatedUser;
  },
);
