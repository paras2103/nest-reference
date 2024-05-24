import { IsEnum, IsOptional, IsArray, ArrayUnique } from 'class-validator';
import { Role } from '../user.enum';

export class FindUserListDto {
	@IsOptional()
	@IsArray()
	@ArrayUnique()
	@IsEnum(Role, { each: true })
	roles: Role[];
}
