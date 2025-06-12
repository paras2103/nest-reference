import { IsEnum, IsOptional, IsArray, ArrayUnique, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';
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

	@IsOptional()
	@IsBoolean()
	@Type(() => Boolean)
	allUsers = false;
}
