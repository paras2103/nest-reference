import { User } from './entities/user.entity';
import { Reportee } from './entities/reportee.entity';
import { UserRoleMapping } from './entities/user-role-mapping.entity';
import { UserDevice } from './entities/user-device.entity';
import { ReportReportee } from './entities/reports-manager-reportee.entity';

export const toUserListDto = (users: User[]) => {
	return users.map((user) => {
		return {
			userId: user.id,
			name: user.name,
			email: user.email,
			organization: user.organization,
			source: user.source,
			linkedin_url: user.linkedin_url,
			affinity_api_key: user.affinity_api_key,
			imageUrl: user.imageUrl,
			googleId: user.googleId,
			createdAt: user.createdAt,
			archive: user.archive,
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
			})
		};
	});
};

export const toUserDto = (
	user: User,
	reportees: Reportee[],
	userRoleMapping: UserRoleMapping[],
	userDevices: UserDevice[],
	reportReportees: ReportReportee[]
) => {
	const userDetails = {
		userId: user.id,
		name: user.name,
		email: user.email,
		organization: user.organization,
		source: user.source,
		linkedin_url: user.linkedin_url,
		affinity_api_key: user.affinity_api_key,
		imageUrl: user.imageUrl,
		googleId: user.googleId,
		createdAt: user.createdAt,
		archive: user.archive,
		roleCodes: userRoleMapping.map((userRoleMapping) => {
			return userRoleMapping.role.roleCode;
		}),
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
		})
	};

	return userDetails;
};
