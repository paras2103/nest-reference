import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsEnum } from 'class-validator';

import { DeviceType } from '../../user/entities/user-device.entity';

export class SalesforceCodeLoginDto {
	@ApiProperty()
	@IsString()
	@IsNotEmpty()
	code: string;

	@ApiProperty()
	@IsString()
	@IsNotEmpty()
	codeVerifier: string;

	@ApiProperty()
	@IsEnum(DeviceType)
	deviceType: string = DeviceType.WEB;

	@ApiProperty()
	@IsString()
	deviceToken: string = DeviceType.WEB;
}
