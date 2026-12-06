import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { InjectRepository } from '@nestjs/typeorm';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Repository } from 'typeorm';
import { User } from '../Modules/user/entities/user.entity';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    @InjectRepository(User) private readonly users: Repository<User>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: configService.get<string>('JWT_SECRET'),
    });
  }

  async validate(payload: {
    id: number;
    name: string;
    email: string;
    organizationId: number;
    role: string;
  }) {
    // Read the demo flag from the DB so tokens issued before it existed are covered too.
    const user = await this.users.findOne({
      where: { id: payload.id },
      select: { id: true, isDemo: true },
    });
    if (!user) {
      throw new UnauthorizedException();
    }
    return {
      id: payload.id,
      name: payload.name,
      email: payload.email,
      organizationId: payload.organizationId,
      role: payload.role,
      isDemo: user.isDemo,
    };
  }
}
