import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(configService: ConfigService) {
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
    return {
      id: payload.id,
      name: payload.name,
      email: payload.email,
      organizationId: payload.organizationId,
      role: payload.role,
    };
  }
}
