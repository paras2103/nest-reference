// export class CreateUserDto {}

import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsObject, IsOptional, MaxLength, MinLength } from 'class-validator';

import { SourceType } from '../entities/user.entity';
import { IsMobile } from 'src/common/validators/mobile.validator';
import type { MobileDTO } from 'src/common/dto/mobile.dto';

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
	@IsObject()
	@IsMobile({ throw_error: true })
	mobile: string;

	@ApiProperty()
	@MinLength(1)
	@MaxLength(250)
	designation: string;
}
