import {
  ForbiddenException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';

export type AuthUser = {
  id: number;
  role: string;
  organizationId?: number;
};

export function assertFound<T>(
  entity: T | null | undefined,
  label = 'Resource',
): T {
  if (!entity) {
    throw new NotFoundException(`${label} not found`);
  }
  return entity;
}

export function assertOrgAccess(
  authUser: AuthUser,
  organizationId: number | undefined | null,
  label = 'Resource',
) {
  if (authUser.role === 'superadmin') {
    return;
  }
  if (!organizationId || authUser.organizationId !== organizationId) {
    throw new ForbiddenException(
      `You do not have access to this ${label.toLowerCase()}`,
    );
  }
}

export function assertSelfOrElevated(authUser: AuthUser, targetUserId: number) {
  if (authUser.role === 'superadmin' || authUser.role === 'admin') {
    return;
  }
  if (authUser.id !== targetUserId) {
    throw new ForbiddenException('You can only access your own profile');
  }
}

export function invalidCredentials(): never {
  throw new UnauthorizedException('Invalid email or password');
}
