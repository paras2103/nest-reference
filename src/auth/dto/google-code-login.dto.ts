import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class GoogleCodeLoginDto {
	@ApiProperty()
	@IsString()
	@IsNotEmpty()
	code: string;
}
