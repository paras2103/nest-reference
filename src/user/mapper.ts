import { maskString } from 'src/helpers/mask.helper';
import { Reportee } from './entities/reportee.entity';
import { ReportReportee } from './entities/reports-reportee.entity';
import { UserDevice } from './entities/user-device.entity';
import { UserRoleMapping } from './entities/user-role-mapping.entity';
import { User } from './entities/user.entity';
import { UsersPreferences } from '../preference/entities/users-preferences.entity';

export const toUserListDto = (users: User[]) => {
	return users.map((user) => {
		return {
			userId: user.id,
			name: user.name,
			email: user.email,
			mobile: user.mobile,
			organization: user.organization,
			source: user.source,
			linkedin_url: user.linkedin_url,
			affinity_api_key: user.affinity_api_key,
			imageUrl: user.imageUrl,
			googleId: user.googleId,
			createdAt: user.createdAt,
			archive: user.archive,
			designation: user.designation,
			googleCalendarPermission: user.google_calender_permission,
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
			hierarchy: user.hierarchy,
			usersPreferences: user.usersPreferences
		};
	});
};

export const toUserDto = (
	user: User,
	reportees: Reportee[],
	userRoleMapping: UserRoleMapping[],
	userDevices: UserDevice[],
	reportReportees: ReportReportee[],
	preferences: UsersPreferences[]
) => {
	const userDetails = {
		userId: user.id,
		name: user.name,
		email: user.email,
		mobile: user.mobile,
		organization: user.organization,
		source: user.source,
		linkedin_url: user.linkedin_url,
		affinity_api_key: maskString(Buffer.from(user.affinity_api_key, 'base64').toString('ascii')),
		imageUrl: user.imageUrl,
		googleId: user.googleId,
		createdAt: user.createdAt,
		archive: user.archive,
		roleCodes: userRoleMapping.map((userRoleMapping) => {
			return userRoleMapping.role.roleCode;
		}),
		designation: user.designation,
		googleCalendarPermission: user.google_calender_permission,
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
		reportReportees: reportReportees.map((el) => {
			return {
				id: el.reporteeId,
				name: el.userReportee?.name,
				email: el.userReportee?.email
			};
		}),
		usersPreferences: preferences.map((el) => {
			return {
				id: el.id,
				name: el.preference?.name,
				preferenceKey: el.preference?.key,
				description: el.preference?.description,
				value: el.preferenceValue
			};
		})
	};

	return userDetails;
};
