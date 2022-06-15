import { User } from './entities/user.entity';
import { Reportee } from './entities/reportee.entity';
import { UserRoleMapping } from './entities/user-role-mapping.entity';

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
			})
		};
	});
};

export const toUserDto = (user: User, reportees: Reportee[], userRoleMapping: UserRoleMapping[]) => {
	let userDetails = {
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
		// roles: userRoleMapping.map((userRoleMapping) => {
		// 	return {
		// 		roleId: userRoleMapping.roleId,
		// 		roleCode: userRoleMapping.role.roleCode,
		// 		roleKey: userRoleMapping.role.roleKey,
		// 		roleTitle: userRoleMapping.role.roleTitle
		// 	};
		// }),
		reportees: reportees.map((reportee) => {
			return {
				userId: reportee.reporteeUser.id,
				memberId: reportee.memberId,
				reporteeId: reportee.reporteeId,
				name: reportee.reporteeUser.name,
				email: reportee.reporteeUser.email,
				linkedin_url: reportee.reporteeUser.linkedin_url
			};
		})
	};

	return userDetails;
};
