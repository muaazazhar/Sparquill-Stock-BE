import { Injectable, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { AccessRequest } from './entities/access-request.entity';
import { CreateAccessRequestDto } from './dto/create-access-request.dto';
import { UpdateAccessRequestDto } from './dto/update-access-request.dto';
import { assertFound } from 'src/common/access.util';
import { MailService } from 'src/mail/mail.service';

@Injectable()
export class AccessRequestService {
  constructor(
    @InjectRepository(AccessRequest)
    private readonly repo: Repository<AccessRequest>,
    private readonly mailService: MailService,
  ) {}

  async create(dto: CreateAccessRequestDto) {
    const existing = await this.repo.findOne({
      where: {
        email: ILike(dto.email.trim()),
        status: 'Pending',
      },
    });
    if (existing) {
      throw new ConflictException(
        'An access request for this email is already pending.',
      );
    }

    const request = this.repo.create({
      name: dto.name.trim(),
      email: dto.email.trim().toLowerCase(),
      organization: dto.organization.trim(),
      status: 'Pending',
    });
    const saved = await this.repo.save(request);
    await this.mailService.sendAccessRequestReceived({
      to: saved.email,
      name: saved.name,
      organization: saved.organization,
    });
    return saved;
  }

  async findAll(status?: string) {
    const where = status ? { status } : {};
    return this.repo.find({
      where,
      order: { created_at: 'DESC', id: 'DESC' },
    });
  }

  async findOne(id: number) {
    return assertFound(
      await this.repo.findOne({ where: { id } }),
      'Access request',
    );
  }

  async update(id: number, dto: UpdateAccessRequestDto) {
    const request = await this.findOne(id);
    const previousStatus = request.status;
    if (dto.status !== undefined) {
      request.status = dto.status;
    }
    if (dto.notes !== undefined) {
      request.notes = dto.notes;
    }
    const saved = await this.repo.save(request);
    if (dto.status && dto.status !== previousStatus) {
      await this.mailService.sendAccessRequestStatus({
        to: saved.email,
        name: saved.name,
        status: saved.status,
        notes: saved.notes || undefined,
      });
    }
    return saved;
  }

  async getCount() {
    const [pending, reviewed, fulfilled, rejected, total] = await Promise.all([
      this.repo.count({ where: { status: 'Pending' } }),
      this.repo.count({ where: { status: 'Reviewed' } }),
      this.repo.count({ where: { status: 'Fulfilled' } }),
      this.repo.count({ where: { status: 'Rejected' } }),
      this.repo.count(),
    ]);
    return {
      pending,
      reviewed,
      fulfilled,
      rejected,
      total,
    };
  }

  async search(query: { search?: string; status?: string }) {
    const qb = this.repo.createQueryBuilder('ar');

    if (query.search) {
      const term = `%${query.search.trim()}%`;
      qb.andWhere(
        '(ar.name ILIKE :term OR ar.email ILIKE :term OR ar.organization ILIKE :term)',
        { term },
      );
    }
    if (query.status) {
      qb.andWhere('ar.status = :status', { status: query.status });
    }

    return qb.orderBy('ar.created_at', 'DESC').getMany();
  }
}
