import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class GoogleRefreshTokenDto {
	@ApiProperty()
	@IsString()
	@IsNotEmpty()
	token: string;
}
