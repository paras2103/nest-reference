import { TypeOrmModule } from '@nestjs/typeorm';
import { AccessTokenStrategy, HeaderApiKeyStrategy } from '../auth/strategies';
import { Module } from '@nestjs/common';
import { RedisCacheModule } from 'src/common/module/redis-cache.module';
import { PreferenceController } from './preference.controller';
import { PreferenceService } from './preference.service';
import { UserService } from '../user/user.service';
import { User } from '../user/entities/user.entity';
import { ReportReportee } from '../user/entities/reports-reportee.entity';
import { Role } from '../user/entities/role.entity';
import { Reportee } from '../user/entities/reportee.entity';
import { UserRoleMapping } from '../user/entities/user-role-mapping.entity';
import { UserDevice } from '../user/entities/user-device.entity';
import { UserGoogleToken } from '../user/entities/user-google-token.entity';
import { UsersPreferences } from './entities/users-preferences.entity';
import { Preference } from './entities/preference.entity';
import { UserSalesforceToken } from 'src/user/entities/user-salesforce-token.entity';
import { Team } from 'src/user/entities/team.entity';
import { UserTeamMapping } from 'src/user/entities/user-team.entity';
import { OktaHelper } from 'src/helpers/okta.helper';
import { OktaJwtStrategy } from 'src/auth/strategies/okta-jwt.strategy';

@Module({
	imports: [
		TypeOrmModule.forFeature([
			Preference,
			User,
			Reportee,
			Role,
			UserRoleMapping,
			UserDevice,
			UserGoogleToken,
			UserSalesforceToken,
			ReportReportee,
			UsersPreferences,
			Team,
			UserTeamMapping
		]),
		RedisCacheModule
	],
	controllers: [PreferenceController],
	providers: [
		PreferenceService,
		UserService,
		OktaJwtStrategy,
		// AccessTokenStrategy,
		HeaderApiKeyStrategy,
		OktaHelper
	],
	exports: [PreferenceService]
})
export class PreferenceModule {}
