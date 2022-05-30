import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';

import { Public } from '../common/decorators';

@Controller('user')
export class UserController {
	constructor(private readonly userService: UserService) {}

	@Post()
	create(@Body() createUserDto: CreateUserDto) {
		return this.userService.create(createUserDto);
	}

	@Public()
	@UseGuards(AuthGuard('api-key'))
	@Get(':id')
	findOne(@Param('id') id: string) {
		return this.userService.findOne(id);
	}

	@Public()
	@UseGuards(AuthGuard('api-key'))
	@Get('/email/:email')
	findOneByEmail(@Param('email') email: string) {
		return this.userService.findOneByEmail(email);
	}
}
