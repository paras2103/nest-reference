import { User } from './entities/user.entity';
import { Reportee } from './entities/reportee.entity';

export const toUserListDto = (users: User[]) => {
	return users.map((user) => {
		return {
			userId: user.id,
			name: user.name,
			email: user.email,
			organization: user.organization,
			source: user.source,
			linkedin_url: user.linkedin_url,
			imageUrl: user.imageUrl,
			googleId: user.googleId,
			createdAt: user.createdAt,
			archive: user.archive
		};
	});
};

export const toUserDto = (user: User, reportees: Reportee[], roles: any[]) => {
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
		roleCodes: roles.map((role) => {
			return role.roleCode;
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
		})
	};

	return userDetails;
};
