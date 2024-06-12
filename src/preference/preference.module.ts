import { TypeOrmModule } from '@nestjs/typeorm';
import { AccessTokenStrategy, HeaderApiKeyStrategy } from '../auth/strategies';
import { Module } from '@nestjs/common';
import { RedisCacheModule } from 'src/common/module/redis-cache.module';
import { PreferenceController } from './preference.controller';
import { PreferenceService } from './preference.service';
import { UserService } from 'src/user/user.service';
import { User } from 'src/user/entities/user.entity';
import { ReportReportee } from 'src/user/entities/reports-reportee.entity';
import { Role } from 'src/user/entities/role.entity';
import { Reportee } from 'src/user/entities/reportee.entity';
import { UserRoleMapping } from 'src/user/entities/user-role-mapping.entity';
import { UserDevice } from 'src/user/entities/user-device.entity';
import { UserGoogleToken } from 'src/user/entities/user-google-token.entity';
import { UsersPreferences } from './users-preferences.entity';
import { Preference } from './preference.entity';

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
			ReportReportee,
			UsersPreferences
		]),
		RedisCacheModule
	],
	controllers: [PreferenceController],
	providers: [PreferenceService, UserService, AccessTokenStrategy, HeaderApiKeyStrategy],
	exports: [PreferenceService]
})
export class PreferenceModule {}
