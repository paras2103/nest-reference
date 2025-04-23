// export class CreateUserDto {}

import { IsJWT, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class TokenDto {
	@ApiProperty()
	@IsJWT()
	token: string;
}

export class OktaTokenDto {
	@ApiProperty()
	@IsString()
	token: string;
}
