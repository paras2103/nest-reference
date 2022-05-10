import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { UserService } from './user.service';
import { UserController } from './user.controller';

import { User } from './entities/user.entity';
import { Reportee } from './entities/reportee.entity';
import { RedisCacheModule } from '../common/module/redis-cache.module';

@Module({
	imports: [TypeOrmModule.forFeature([User, Reportee]), RedisCacheModule],
	controllers: [UserController],
	providers: [UserService],
	exports: [UserService]
})
export class UserModule {}
