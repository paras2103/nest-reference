// export class CreateUserDto {}

import { IsJWT } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class GoogleLoginDto {
	@ApiProperty()
	@IsJWT()
	idToken: string;
}
