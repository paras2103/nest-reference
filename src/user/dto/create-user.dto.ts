// export class CreateUserDto {}

import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsEmail, IsEnum, IsIn, IsObject, IsOptional, MaxLength, MinLength } from 'class-validator';
import { Transform } from 'class-transformer';

import { SourceType } from '../entities/user.entity';
import { IsMobile } from 'src/common/validators/mobile.validator';
import { TEAM } from 'src/common/constants/team';
import { JARVIS_ROLES } from 'src/common/constants/role';

const VALID_ROLE_CODES = JARVIS_ROLES.map((role) => role.roleCode);

export class CreateUserDto {
	@ApiProperty()
	@MinLength(1)
	@MaxLength(500)
	name: string;

	@ApiProperty()
	@IsEmail()
	email: string;

	@ApiProperty()
	@MinLength(0)
	@MaxLength(500)
	@IsOptional()
	organization?: string;

	@ApiProperty()
	@IsOptional()
	linkedin_url?: string;

	@ApiProperty()
	@IsOptional()
	affinity_api_key?: string;

	@ApiProperty()
	@IsEnum(SourceType)
	source?: string;

	@ApiProperty()
	@IsOptional()
	googleId: string;

	@ApiProperty()
	@IsOptional()
	password?: string;

	@ApiProperty()
	@IsOptional()
	imageUrl: string;

	@ApiProperty()
	@IsOptional()
	@IsObject()
	@IsMobile({ throw_error: true })
	mobile: string;

	@ApiProperty()
	@MinLength(1)
	@MaxLength(250)
	@IsOptional()
	designation: string;

	@ApiProperty()
	@IsArray()
	@IsIn(VALID_ROLE_CODES, { each: true })
	roleCodes?: number[];

	@ApiProperty()
	@IsArray()
	@Transform(({ value }) => (Array.isArray(value) && value.length ? value : ['in']))
	@IsIn(Object.values(TEAM), { each: true })
	team?: string[];
}
