// import { maskString } from 'src/helpers/mask.helper';
import { Reportee } from './entities/reportee.entity';
import { ReportReportee } from './entities/reports-reportee.entity';
import { UserDevice } from './entities/user-device.entity';
import { UserRoleMapping } from './entities/user-role-mapping.entity';
import { User } from './entities/user.entity';
import { UsersPreferences } from '../preference/entities/users-preferences.entity';
import { keyBy } from '../helpers/common.helper';
import { UserTeamMapping } from './entities/user-team.entity';

export const toUserListDto = (users: User[]) => {
	return users.map((user) => {
		return {
			userId: user.id,
			name: user.name,
			email: user.email,
			mobile: user.mobile,
			countryCode: user.countryCode,
			organization: user.organization,
			source: user.source,
			linkedin_url: user.linkedin_url,
			affinity_api_key: user.affinity_api_key,
			imageUrl: user.imageUrl,
			googleId: user.googleId,
			createdAt: user.createdAt,
			archive: user.archive,
			designation: user.designation,
			hasCalendarAccess: user.hasCalendarAccess,
			reportees: user.reporteeDetails.map((reportee) => {
				return {
					userId: reportee.reporteeUser.id,
					memberId: reportee.memberId,
					reporteeId: reportee.reporteeId,
					name: reportee.reporteeUser.name,
					email: reportee.reporteeUser.email,
					linkedin_url: reportee.reporteeUser.linkedin_url
				};
			}),
			reportReportees: user.userReportReportees?.map((reportee) => {
				return {
					id: reportee.id,
					name: reportee?.userReportee?.name,
					email: reportee?.userReportee?.email
				};
			}),
			roles: user.userRoleMappings?.map((userRole) => ({
				id: userRole.role.id,
				key: userRole.role.roleKey,
				code: userRole.role.roleCode,
				title: userRole.role.roleTitle
			})),
			team: user.userTeamMappings?.map((userTeam) => {
				return userTeam.team.code;
			}),
			hierarchy: user.hierarchy,
			preferences: user.usersPreferences
		};
	});
};

export const toUserDto = (
	user: User,
	reportees: Reportee[],
	userRoleMapping: UserRoleMapping[],
	userDevices: UserDevice[],
	reportReportees: ReportReportee[],
	preferences: UsersPreferences[],
	userTeamMapping: UserTeamMapping[]
) => {
	const userDetails = {
		userId: user.id,
		name: user.name,
		email: user.email,
		mobile: user.mobile,
		countryCode: user.countryCode,
		organization: user.organization,
		source: user.source,
		linkedin_url: user.linkedin_url,
		affinity_api_key: user.affinity_api_key,
		// affinity_api_key: maskString(Buffer.from(user.affinity_api_key, 'base64').toString('ascii')),
		imageUrl: user.imageUrl,
		googleId: user.googleId,
		createdAt: user.createdAt,
		archive: user.archive,
		roleCodes: userRoleMapping.map((userRoleMapping) => {
			return userRoleMapping.role.roleCode;
		}),
		team: userTeamMapping.length ? userTeamMapping.map((mapping) => mapping.team.code) : ['in'],
		designation: user.designation,
		hasCalendarAccess: user.hasCalendarAccess,
		reportees: reportees.map((reportee) => {
			return {
				userId: reportee.reporteeUser.id,
				memberId: reportee.memberId,
				reporteeId: reportee.reporteeId,
				name: reportee.reporteeUser.name,
				email: reportee.reporteeUser.email,
				linkedin_url: reportee.reporteeUser.linkedin_url
			};
		}),
		devices: userDevices.map((userDevice) => {
			return {
				deviceId: userDevice.id,
				deviceToken: userDevice.deviceToken,
				deviceType: userDevice.deviceType
			};
		}),
		reportReportees: reportReportees
			?.filter((el) => !el.userReportee?.archive)
			.map((el) => {
				return {
					id: el.reporteeId,
					name: el.userReportee?.name,
					email: el.userReportee?.email
				};
			}),

		preferences: preferences.reduce((acc, pref) => {
			acc[pref.key] = pref.value === 'true' ? true : pref.value === 'false' ? false : pref.value;
			return acc;
		}, {})
	};

	return userDetails;
};
