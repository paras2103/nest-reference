import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsPhoneNumber, MaxLength, MinLength } from 'class-validator';
import { Entity } from 'typeorm';

@Entity()
export class UpdateUserDto {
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
}
