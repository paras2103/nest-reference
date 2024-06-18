import { ApiProperty } from '@nestjs/swagger';
import {
	IsArray,
	IsBoolean,
	IsNotEmpty,
	IsNotEmptyObject,
	IsObject,
	IsOptional,
	IsString,
	IsUrl,
	IsUUID,
	MaxLength,
	MinLength,
	ValidateNested
} from 'class-validator';
import type { Preference } from 'src/preference/entities/preference.entity';

import { MobileDTO } from 'src/common/dto/mobile.dto';
import { IsMobile } from 'src/common/validators/mobile.validator';
import { Type } from 'class-transformer';

export class UserUpdateDTO {
	@ApiProperty()
	@IsBoolean()
	@IsOptional()
	hasCalendarAccess?: boolean;

	@ApiProperty()
	@IsUrl()
	@IsOptional()
	@IsString()
	@IsNotEmpty()
	imageUrl?: string;

	@ApiProperty()
	@MaxLength(250)
	@IsString()
	@IsOptional()
	@IsNotEmpty()
	designation?: string;

	@ApiProperty()
	@IsOptional()
	@MaxLength(250)
	@IsString()
	@IsUrl()
	@IsNotEmpty()
	linkedinUrl?: string;

	@ApiProperty()
	@MinLength(10)
	@IsOptional()
	@IsString()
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

	@ApiProperty({ readOnly: true, required: true })
	@IsNotEmpty()
	@IsUUID()
	userId: string;
}

export class BulkUpdateDTO {
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => UserUpdateDTO)
	users: UserUpdateDTO[];
}
