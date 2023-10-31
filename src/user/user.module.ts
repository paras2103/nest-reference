import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { UserService } from './user.service';
import { UserController } from './user.controller';

import { User } from './entities/user.entity';
import { Reportee } from './entities/reportee.entity';
import { Role } from './entities/role.entity';
import { UserRoleMapping } from './entities/user-role-mapping.entity';
import { UserDevice } from './entities/user-device.entity';
import { UserGoogleToken } from './entities/user-google-token.entity';
import { ReportReportee } from './entities/reports-manager-reportee.entity';

import { RedisCacheModule } from '../common/module/redis-cache.module';

import { AccessTokenStrategy, HeaderApiKeyStrategy } from '../auth/strategies';

@Module({
	imports: [
		TypeOrmModule.forFeature([User, Reportee, Role, UserRoleMapping, UserDevice, UserGoogleToken, ReportReportee]),
		RedisCacheModule
	],
	controllers: [UserController],
	providers: [UserService, AccessTokenStrategy, HeaderApiKeyStrategy],
	exports: [UserService]
})
export class UserModule {}
