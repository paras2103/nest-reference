import { Injectable, HttpException, HttpStatus } from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { CreateUserDto } from './dto/create-user.dto';

import { User } from './entities/user.entity';
import { Reportee } from './entities/reportee.entity';

import { toUserDto } from './mapper';

import { JARVIS_ROLES, JARVIS_ADMIN_USERS } from '../common/constants/role';
import { JARVIS_ORGANIZATION } from '../common/constants/organization';
import { RedisCacheService } from '../common/service/redis-cache.service';

@Injectable()
export class UserService {
	constructor(
		private readonly cacheManager: RedisCacheService,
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

		let roles = await this.getUserRole(user);

		return {
			message: 'User added successfully',
			user: toUserDto(user, [], roles)
		};
	}

	async findOne(userId: string) {
		let cacheUser = await this.cacheManager.get(userId);
		if (cacheUser) {
			return cacheUser;
		}

		let user = await this.userRepo.findOne({
			where: {
				id: userId,
				archive: false
			}
		});

		if (!user) {
			return null;
		}

		let reporteeList = await this.getReporteeList(user.id);
		let roles = await this.getUserRole(user);

		return toUserDto(user, reporteeList, roles);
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
		let roles = await this.getUserRole(user);

		return toUserDto(user, reporteeList, roles);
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

	async getUserRole(user: any) {
		let roles = [];
		if (user.organization && JARVIS_ORGANIZATION.includes(user.organization)) {
			roles.push(JARVIS_ROLES.find((role) => role.roleKey == 'JARVIS_USER'));

			if (JARVIS_ADMIN_USERS.includes(user.email)) {
				roles.push(JARVIS_ROLES.find((role) => role.roleKey == 'JARVIS_ADMIN'));
			}
		} else {
			roles.push(JARVIS_ROLES.find((role) => role.roleKey == 'GUEST'));
		}

		return roles;
	}
}
