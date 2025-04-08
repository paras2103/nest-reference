import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';

import { UsersPreferences } from '../../preference/entities/users-preferences.entity';
import { Reportee } from './reportee.entity';
import { ReportReportee } from './reports-reportee.entity';
import { UserDevice } from './user-device.entity';
import { UserGoogleToken } from './user-google-token.entity';
import { UserRoleMapping } from './user-role-mapping.entity';
import { UserTeamMapping } from './user-team.entity';

export enum SourceType {
	WEB = 'web',
	GOOGLE = 'google'
}
@Entity('users')
export class User {
	@PrimaryGeneratedColumn('uuid')
	id: string;

	@Column({ type: 'text', nullable: false })
	name: string;

	@Column({ type: 'text', unique: true, nullable: false })
	email: string;

	@Column({ type: 'text', nullable: false, default: '' })
	organization: string;

	@Column({ type: 'text', nullable: false, default: '' })
	linkedin_url: string;

	@Column({ type: 'boolean', nullable: false, default: false })
	archive: boolean;

	@Column({ type: 'text', nullable: false, default: '' })
	affinity_api_key: string;

	@Column({ type: 'enum', enum: SourceType, default: SourceType.WEB })
	source: string;

	@Column({ type: 'text', name: 'google_id', unique: true, nullable: true })
	googleId: string;

	@Column({ type: 'text', name: 'image_url', nullable: false, default: '' })
	imageUrl: string;

	@Column({ type: 'timestamp with time zone', name: 'created_at', nullable: false, default: () => 'CURRENT_TIMESTAMP' })
	createdAt: Date;

	@Column({ type: 'timestamp with time zone', name: 'updated_at', nullable: false, default: () => 'CURRENT_TIMESTAMP' })
	updatedAt: Date;

	@Column({ type: 'timestamp with time zone', name: 'deleted_at', nullable: true })
	deletedAt: Date;

	@Column({ type: 'int', nullable: true })
	hierarchy: number;

	@Column({ type: 'varchar', nullable: true })
	designation: string;

	@Column({ type: 'boolean', name: 'has_calendar_access', nullable: false, default: false })
	hasCalendarAccess: boolean;

	@Column({ type: 'varchar', nullable: true, length: 15 })
	mobile: string;

	@Column({ type: 'varchar', name: 'country_code', nullable: true, length: 3 })
	countryCode: string;

	// Relations
	@OneToMany(() => Reportee, (reportee) => reportee.reporteeUser)
	reporteeDetails: Reportee[];

	@OneToMany(() => UserRoleMapping, (userRoleMapping) => userRoleMapping.user)
	userRoleMappings: UserRoleMapping[];

	@OneToMany(() => UserDevice, (userDevice) => userDevice.user)
	userDevices: UserDevice[];

	@OneToMany(() => UserGoogleToken, (userGoogleToken) => userGoogleToken.user)
	userGoogleTokens: UserGoogleToken[];

	@OneToMany(() => ReportReportee, (reportReportee) => reportReportee.userReportee)
	userReportReportees: ReportReportee[];

	@OneToMany(() => ReportReportee, (reportReportee) => reportReportee.userManager)
	userReportManagers: ReportReportee[];

	@OneToMany(() => UsersPreferences, (userPreference) => userPreference.user)
	usersPreferences: UsersPreferences[];

	@OneToMany(() => UserTeamMapping, (userTeamMapping) => userTeamMapping.user)
	userTeamMappings: UserTeamMapping[];
}
