import { ApiProperty } from '@nestjs/swagger';
import { IsISO31661Alpha3, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';

export class MobileDTO {
	@ApiProperty()
	@IsISO31661Alpha3()
	@IsNotEmpty()
	countryCode: string;

	@ApiProperty()
	@IsString()
	@IsNotEmpty()
	@MinLength(7)
	number: string;

	@ApiProperty({ readOnly: true })
	@IsOptional()
	fullNumber: string;
}
