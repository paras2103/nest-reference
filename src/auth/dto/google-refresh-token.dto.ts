import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class GoogleRefreshTokenDto {
	@ApiProperty()
	@IsString()
	@IsNotEmpty()
	token: string;
}

export class SalesforceRefreshTokenDto {
	@ApiProperty()
	@IsString()
	@IsNotEmpty()
	token: string;
}

export class OktaRefreshTokenDto {
	@ApiProperty()
	@IsString()
	@IsNotEmpty()
	token: string;
}
