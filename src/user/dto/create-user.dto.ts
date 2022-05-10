// export class CreateUserDto {}

import { IsOptional, IsEmail, MinLength, MaxLength, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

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
}
