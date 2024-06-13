import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsNotEmptyObject, IsObject, IsOptional, IsPhoneNumber, IsUrl, MaxLength, MinLength } from 'class-validator';
import { Entity } from 'typeorm';

export class TeamPreference {
	@IsNotEmpty()
	key: string;

	@IsNotEmpty()
	value: string;
}

@Entity()
export class UpdateUserDto {
	@ApiProperty()
	@IsUrl()
	@IsOptional()
	imageUrl?: string;

	@ApiProperty()
	@MinLength(1)
	@MaxLength(500)
	@IsOptional()
	designation?: string;

	@ApiProperty()
	@MinLength(1)
	@IsOptional()
	@MaxLength(500)
	linkedin_url?: string;

	@ApiProperty()
	@MinLength(10)
	@IsOptional()
	affinity_api_key?: string;

	@ApiProperty()
	@IsOptional()
	@IsPhoneNumber('any' as any, { message: 'Please use mobile number with correct format eg: +91xxxxxxxxxx' })
	mobile: string;

	@ApiProperty()
	@IsNotEmptyObject()
	@IsObject()
	@IsOptional()
	@Type(() => TeamPreference)
	teamPreference?: { key: string; value: string };
}
