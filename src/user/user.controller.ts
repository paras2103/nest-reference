import { Controller, Get, Post, Body, Param, UseGuards, Query } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';

import { Public } from '../common/decorators';
import { FindUserListDto } from './dto/find-user-list.dto';

@Controller('user')
export class UserController {
	constructor(private readonly userService: UserService) {}

	@Post()
	create(@Body() createUserDto: CreateUserDto) {
		return this.userService.create(createUserDto);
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
	@UseGuards(AuthGuard('api-key'))
	@Get('/:id')
	findOne(@Param('id') id: string) {
		return this.userService.findOne(id);
	}
}
