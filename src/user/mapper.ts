import { User } from './entities/user.entity';
import { Reportee } from './entities/reportee.entity';

export const toUserDto = (user: User, reportees: Reportee[], roles: any[]) => {
	let userDetails = {
		userId: user.id,
		email: user.email,
		name: user.name,
		linkedinUrl: user.linkedin_url,
		imageUrl: user.imageUrl,
		googleId: user.googleId,
		createdAt: user.createdAt,
		affinity_api_key: user.affinity_api_key,
		archive: user.archive,
		roles,
		reportees: reportees.map((reportee) => {
			return {
				userId: reportee.reporteeId,
				memberId: reportee.memberId,
				name: reportee.reporteeUser.name,
				email: reportee.reporteeUser.email
			};
		})
	};

	return userDetails;
};
