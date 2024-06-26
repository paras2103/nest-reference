import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNotEmptyObject, IsObject, IsOptional, IsUrl, MaxLength, MinLength } from 'class-validator';
import type { Preference } from 'src/preference/entities/preference.entity';
import { Entity } from 'typeorm';

import { MobileDTO } from 'src/common/dto/mobile.dto';
import { IsValidLinkedinUrl } from 'src/common/validators/linkedin.validator';
import { IsMobile } from 'src/common/validators/mobile.validator';

@Entity()
export class UpdateUserDto {
	@ApiProperty()
	@IsUrl()
	@IsOptional()
	@IsNotEmpty()
	imageUrl?: string;

	@ApiProperty()
	@MinLength(1)
	@MaxLength(250)
	@IsOptional()
	@IsNotEmpty()
	designation?: string;

	@ApiProperty()
	@MinLength(1)
	@IsOptional()
	@MaxLength(250)
	@IsValidLinkedinUrl({ message: 'Please provide a valid LinkedIn URL' })
	@IsNotEmpty()
	linkedinUrl?: string;

	@ApiProperty()
	@MinLength(10)
	@IsOptional()
	@IsNotEmpty()
	affinityApiKey?: string;

	@ApiProperty()
	@IsOptional()
	@IsNotEmptyObject()
	@IsObject()
	@IsMobile({ throw_error: true })
	mobile?: MobileDTO;

	@ApiProperty()
	@IsNotEmptyObject()
	@IsObject()
	@IsOptional()
	preferences?: Preference;
}
