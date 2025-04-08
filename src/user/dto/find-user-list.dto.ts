import { IsEnum, IsOptional, IsArray, ArrayUnique } from 'class-validator';
import { Role, Team } from '../user.enum';

export class FindUserListDto {
	@IsOptional()
	@IsArray()
	@ArrayUnique()
	@IsEnum(Role, { each: true })
	roles: Role[];

	@IsOptional()
	@IsArray()
	@ArrayUnique()
	@IsEnum(Team, { each: true })
	team: Team[];
}
