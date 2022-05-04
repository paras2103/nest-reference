import { Injectable, HttpException, HttpStatus } from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { CreateUserDto } from './dto/create-user.dto';

import { User } from './entities/user.entity';
import { Reportee } from './entities/reportee.entity';

import { toUserDto } from './mapper';

@Injectable()
export class UserService {
	constructor(
		@InjectRepository(User)
		private userRepo: Repository<User>,
		@InjectRepository(Reportee)
		private reporteeRepo: Repository<Reportee>
	) {}

	async create(createUserDto: CreateUserDto) {
		let dbUser = await this.findOneByEmail(createUserDto.email);
		if (dbUser) {
			throw new HttpException('User already exists.', HttpStatus.BAD_REQUEST);
		}

		let user = this.userRepo.create(createUserDto);
		await this.userRepo.save(user);

		return {
			message: 'User added successfully',
			user: toUserDto(user, [])
		};
	}

	async findOne(id: string) {
		let user = await this.userRepo.findOne({
			where: {
				id,
				archive: false
			}
		});

		if (!user) {
			return null;
		}

		let reporteeList = await this.getReporteeList(user.id);

		return toUserDto(user, reporteeList);
	}

	async findOneByEmail(email: string) {
		let user = await this.userRepo.findOne({
			where: {
				email,
				archive: false
			}
		});

		if (!user) {
			return null;
		}

		let reporteeList = await this.getReporteeList(user.id);

		return toUserDto(user, reporteeList);
	}

	async getReporteeList(userId: string) {
		return this.reporteeRepo.find({
			where: {
				memberId: userId,
				archive: false
			},
			relations: ['reporteeUser']
		});
	}
}
