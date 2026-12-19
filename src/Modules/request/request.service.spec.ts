import { ForbiddenException } from '@nestjs/common';
import { RequestService } from './request.service';

// Regression tests for the access-control fixes:
//  - an employee cannot approve/reject a request (self-approve escalation)
//  - no user can read/change a request outside their own organization (IDOR)
describe('RequestService access control', () => {
  // A request created by employee id 20 in organization 1.
  const request = () => ({
    id: 7,
    type: 'Acquire',
    status: 'Pending',
    item: { id: 1 },
    user: { id: 20, organization: { id: 1 } },
  });

  const makeService = (stored: any) => {
    const repo = {
      findOne: jest.fn().mockResolvedValue(stored),
      save: jest.fn((r) => Promise.resolve(r)),
      remove: jest.fn((r) => Promise.resolve(r)),
    };
    const itemService = { update: jest.fn().mockResolvedValue(undefined) };
    const service = new RequestService(repo as any, {} as any, itemService as any);
    return { service, repo, itemService };
  };

  const owner = { id: 20, role: 'employee', organizationId: 1 };
  const otherEmployee = { id: 99, role: 'employee', organizationId: 1 };
  const sameOrgAdmin = { id: 2, role: 'admin', organizationId: 1 };
  const otherOrgAdmin = { id: 3, role: 'admin', organizationId: 2 };
  const superadmin = { id: 1, role: 'superadmin', organizationId: undefined };

  it('lets the owner read their own request', async () => {
    const { service } = makeService(request());
    await expect(service.findOne(7, owner)).resolves.toMatchObject({ id: 7 });
  });

  it('blocks another employee from reading the request', async () => {
    const { service } = makeService(request());
    await expect(service.findOne(7, otherEmployee)).rejects.toBeInstanceOf(
      ForbiddenException,
    );
  });

  it('blocks an admin from another organization (IDOR)', async () => {
    const { service } = makeService(request());
    await expect(service.findOne(7, otherOrgAdmin)).rejects.toBeInstanceOf(
      ForbiddenException,
    );
  });

  it('allows the same-org admin and the superadmin', async () => {
    const a = makeService(request());
    await expect(a.service.findOne(7, sameOrgAdmin)).resolves.toMatchObject({
      id: 7,
    });
    const b = makeService(request());
    await expect(b.service.findOne(7, superadmin)).resolves.toMatchObject({
      id: 7,
    });
  });

  it('stops an employee approving their own request', async () => {
    const { service, repo } = makeService(request());
    await expect(
      service.update(7, { status: 'Approved' } as any, owner),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(repo.save).not.toHaveBeenCalled();
  });

  it('lets the org admin approve a request in their org', async () => {
    const { service, repo, itemService } = makeService(request());
    await service.update(7, { status: 'Approved' } as any, sameOrgAdmin);
    expect(itemService.update).toHaveBeenCalled();
    expect(repo.save).toHaveBeenCalledWith(
      expect.objectContaining({ status: 'Approved' }),
    );
  });

  it('stops a cross-org admin changing the request', async () => {
    const { service, repo } = makeService(request());
    await expect(
      service.update(7, { status: 'Rejected' } as any, otherOrgAdmin),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(repo.save).not.toHaveBeenCalled();
  });
});
