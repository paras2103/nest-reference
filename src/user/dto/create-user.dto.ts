// export class CreateUserDto {}

import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsOptional, IsPhoneNumber, MaxLength, MinLength } from 'class-validator';

import { SourceType } from '../entities/user.entity';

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
	imageUrl: string;

	@ApiProperty()
	@IsOptional()
	@IsPhoneNumber()
	mobile: string;

	@ApiProperty()
	@MinLength(1)
	@MaxLength(250)
	designation: string;
}
