// export class CreateUserDto {}

import { IsNotEmpty, IsOptional, IsEmail, MinLength, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
	@ApiProperty()
	@IsEmail()
	email: string;

	@ApiProperty()
	@MinLength(1)
	@MaxLength(500)
	name: string;

	@ApiProperty()
	@IsOptional()
	linkedin_url: string;

	@ApiProperty()
	@IsOptional()
	affinity_api_key: string;

	@ApiProperty()
	@IsOptional()
	googleId: string;

	@ApiProperty()
	@IsOptional()
	imageUrl: string;
}
