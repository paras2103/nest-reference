import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmptyObject, IsObject, IsOptional, IsUrl, MaxLength, MinLength } from 'class-validator';
import type { Preference } from 'src/preference/entities/preference.entity';
import { Entity } from 'typeorm';

import { MobileDTO } from 'src/common/dto/mobile.dto';
import { IsMobile } from 'src/common/validators/mobile.validator';

@Entity()
export class UpdateUserDto {
	@ApiProperty()
	@IsUrl()
	@IsOptional()
	imageUrl?: string;

	@ApiProperty()
	@MinLength(1)
	@MaxLength(250)
	@IsOptional()
	designation?: string;

	@ApiProperty()
	@MinLength(1)
	@IsOptional()
	@MaxLength(250)
	@IsUrl()
	linkedinUrl?: string;

	@ApiProperty()
	@MinLength(10)
	@IsOptional()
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
