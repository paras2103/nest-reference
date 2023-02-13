import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsEnum } from 'class-validator';

import { DeviceType } from '../../user/entities/user-device.entity';

export class GoogleCodeLoginDto {
	@ApiProperty()
	@IsString()
	@IsNotEmpty()
	code: string;

	@ApiProperty()
	@IsEnum(DeviceType)
	deviceType: string = DeviceType.WEB;

	@ApiProperty()
	@IsString()
	deviceToken: string = DeviceType.WEB;
}
