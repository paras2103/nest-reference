import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { UserController } from './user.controller';
import { UserService } from './user.service';

import { Reportee } from './entities/reportee.entity';
import { ReportReportee } from './entities/reports-reportee.entity';
import { Role } from './entities/role.entity';
import { UserDevice } from './entities/user-device.entity';
import { UserGoogleToken } from './entities/user-google-token.entity';
import { UserRoleMapping } from './entities/user-role-mapping.entity';
import { User } from './entities/user.entity';

import { RedisCacheModule } from '../common/module/redis-cache.module';

import { AccessTokenStrategy, HeaderApiKeyStrategy } from '../auth/strategies';
import { UsersPreferences } from '../preference/entities/users-preferences.entity';
import { S3Service } from '../common/service/s3.service';
import { Preference } from '../preference/entities/preference.entity';
import { PreferenceService } from '../preference/preference.service';
import { UserSalesforceToken } from './entities/user-salesforce-token.entity';
import { UserTeamMapping } from './entities/user-team.entity';
import { Team } from './entities/team.entity';
import { OktaHelper } from 'src/helpers/okta.helper';
import { OktaJwtStrategy } from 'src/auth/strategies/okta-jwt.strategy';

@Module({
	imports: [
		TypeOrmModule.forFeature([
			User,
			Reportee,
			Role,
			UserRoleMapping,
			UserDevice,
			UserGoogleToken,
			UserSalesforceToken,
			ReportReportee,
			UsersPreferences,
			Preference,
			Team,
			UserTeamMapping
		]),
		RedisCacheModule
	],
	controllers: [UserController],
	providers: [
		UserService,
		PreferenceService,
		S3Service,
		OktaJwtStrategy,
		//  AccessTokenStrategy,
		HeaderApiKeyStrategy,
		OktaHelper
	],
	exports: [UserService]
})
export class UserModule {}
