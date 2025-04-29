import { Body, Controller, Get, Param, Patch, Post, Query, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { FileInterceptor } from '@nestjs/platform-express';

import { GetCurrentUser, Public } from '../common/decorators';
import { fileValidation } from '../common/utils';
import { S3Service } from './../common/service/s3.service';

import { BulkUpdateDTO } from './dto/bulk-update-user.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { FindUserListDto } from './dto/find-user-list.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserService } from './user.service';

@Controller('user')
export class UserController {
	constructor(private readonly userService: UserService, private readonly s3Service: S3Service) {}

	@Public()
	@Post()
	@UseGuards(AuthGuard('api-key'))
	create(@Body() createUserDto: CreateUserDto) {
		return this.userService.create(createUserDto);
	}

	@Patch()
	@UseGuards(AuthGuard('jwt'))
	update(@Body() updateUserDto: UpdateUserDto, @GetCurrentUser() user) {
		return this.userService.update(updateUserDto, user);
	}

	@Public()
	@Patch('bulk')
	@UseGuards(AuthGuard('api-key'))
	bulkUpdate(@Body() updateUserDto: BulkUpdateDTO) {
		return this.userService.bulkUpdate(updateUserDto.users);
	}

	@Post('upload')
	@UseGuards(AuthGuard('jwt'))
	@UseInterceptors(FileInterceptor('file'))
	async uploadFile(
		@UploadedFile(fileValidation())
		file,
		@GetCurrentUser() user
	) {
		const { url: imageUrl } = await this.s3Service.uploadFile(file, user.userId);
		return this.userService.update({ imageUrl } as UpdateUserDto, { userId: user.userId });
	}

	@Public()
	@Post('upload/:id')
	@UseGuards(AuthGuard('api-key'))
	@UseInterceptors(FileInterceptor('file'))
	async internalUploadFile(
		@UploadedFile(fileValidation())
		file,
		@Param('id') userId: string
	) {
		const { url: imageUrl } = await this.s3Service.uploadFile(file, userId);
		return this.userService.update({ imageUrl } as UpdateUserDto, { userId });
	}

	@Public()
	@UseGuards(AuthGuard('api-key'))
	@Get('/list')
	find(@Query() query: FindUserListDto) {
		return this.userService.find(query);
	}

	@Public()
	@UseGuards(AuthGuard('api-key'))
	@Get('/list-all')
	findAll() {
		return this.userService.findAll();
	}

	@Public()
	@UseGuards(AuthGuard('api-key'))
	@Get('/user-by-email')
	findOneByEmail(@Query('email') email: string) {
		return this.userService.findOneByEmail(email);
	}

	@Public()
	@UseGuards(AuthGuard('api-key'))
	@Get('/user-by-name')
	findOneByName(@Query('name') name: string) {
		return this.userService.findOneByName(name);
	}

	@Public()
	@UseGuards(AuthGuard('api-key'))
	@Get('/google-token/:id')
	getUserGoogleToken(@Param('id') id: string) {
		return this.userService.getUserGoogleToken(id);
	}

	@Public()
	@UseGuards(AuthGuard('jwt'))
	@Get('/me')
	findUserData(@GetCurrentUser() user: any) {
		return this.userService.findOne(user.userId, true, { maskAffinityKey: true });
	}

	@Public()
	@UseGuards(AuthGuard('api-key'))
	@Get('/:id')
	findOne(@Param('id') id: string) {
		return this.userService.findOne(id);
	}

	@Public()
	@UseGuards(AuthGuard('api-key'))
	@Get('/:id/reportees')
	findUserReportees(@Param('id') id: string) {
		return this.userService.getReporteesList(id);
	}
}
