import { Repository } from 'typeorm';
import { Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { User } from '../../../database/entities/user.entity';
import { Tenant } from '../../../database/entities/tenant.entity';
declare const JwtStrategy_base: new (...args: any[]) => Strategy;
export declare class JwtStrategy extends JwtStrategy_base {
    private userRepository;
    private tenantRepository;
    private configService;
    constructor(userRepository: Repository<User>, tenantRepository: Repository<Tenant>, configService: ConfigService);
    validate(payload: any): Promise<User>;
}
export {};
