import { Injectable, HttpException, HttpStatus } from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Raw } from 'typeorm';

import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

import { User } from './entities/user.entity';
import { Reportee } from './entities/reportee.entity';
import { Role } from './entities/role.entity';
import { UserRoleMapping } from './entities/user-role-mapping.entity';

import { toUserDto, toUserListDto } from './mapper';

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
		private reporteeRepo: Repository<Reportee>,
		@InjectRepository(Role)
		private roleRepo: Repository<Role>,
		@InjectRepository(UserRoleMapping)
		private userRoleMappingRepo: Repository<UserRoleMapping>
	) {}

	async checkUserById(userId: string) {
		let user = await this.userRepo.findOne({
			where: {
				id: userId,
				archive: false
			}
		});

		if (!user) {
			return {
				isExists: false,
				user: {}
			};
		}

		return {
			isExists: true,
			user
		};
	}

	async create(createUserDto: CreateUserDto) {
		let dbUser = await this.findOneByEmail(createUserDto.email);
		if (dbUser) {
			throw new HttpException('User already exists.', HttpStatus.BAD_REQUEST);
		}

		let user = this.userRepo.create(createUserDto);
		await this.userRepo.save(user);

		let roles = await this.getUserRole(user.id);

		return {
			message: 'User added successfully',
			user: toUserDto(user, [], roles)
		};
	}

	async update(userId: string, updateUserDto: UpdateUserDto) {}

	async find() {
		let dbUsers = await this.userRepo.find({
			where: {
				archive: false
			},
			relations: ['reporteeDetails', 'reporteeDetails.reporteeUser']
		});

		return toUserListDto(dbUsers);
	}

	async findAll() {
		let dbUsers = await this.userRepo.find({
			relations: ['reporteeDetails', 'reporteeDetails.reporteeUser']
		});

		return toUserListDto(dbUsers);
	}

	async findOne(userId: string) {
		let cacheUser = await this.cacheManager.get(userId);
		if (cacheUser) {
			return cacheUser;
		}

		let dbUser = await this.userRepo.findOne({
			where: {
				id: userId,
				archive: false
			}
		});

		if (!dbUser) {
			throw new HttpException(
				{
					message: 'User not found'
				},
				HttpStatus.BAD_REQUEST
			);
		}

		const [reporteeList, roles] = await Promise.all([this.getReporteeList(dbUser.id), await this.getUserRole(dbUser.id)]);
		let user = toUserDto(dbUser, reporteeList, roles);

		let yearTTL = 365 * 24 * 60 * 60;
		await this.cacheManager.set(user.userId, user, yearTTL);
		await this.cacheManager.set(user.email, user, yearTTL);

		return user;
	}

	async findOneByEmail(email: string) {
		let cacheUser = await this.cacheManager.get(email);
		if (cacheUser) {
			return cacheUser;
		}

		let dbUser = await this.userRepo.findOne({
			where: {
				email,
				archive: false
			}
		});

		if (!dbUser) {
			throw new HttpException(
				{
					message: 'User not found'
				},
				HttpStatus.BAD_REQUEST
			);
		}

		const [reporteeList, roles] = await Promise.all([this.getReporteeList(dbUser.id), await this.getUserRole(dbUser.id)]);
		let user = toUserDto(dbUser, reporteeList, roles);

		let yearTTL = 365 * 24 * 60 * 60;
		await this.cacheManager.set(user.userId, user, yearTTL);
		await this.cacheManager.set(user.email, user, yearTTL);

		return user;
	}

	async findOneByName(name: string) {
		let dbUser = await this.userRepo.findOne({
			where: {
				name: Raw(() => `LOWER(name) = LOWER(:name)`, { name }),
				archive: false
			}
		});

		if (!dbUser) {
			throw new HttpException(
				{
					message: 'User not found'
				},
				HttpStatus.BAD_REQUEST
			);
		}

		const [reporteeList, roles] = await Promise.all([this.getReporteeList(dbUser.id), await this.getUserRole(dbUser.id)]);
		let user = toUserDto(dbUser, reporteeList, roles);

		let yearTTL = 365 * 24 * 60 * 60;
		await this.cacheManager.set(user.userId, user, yearTTL);
		await this.cacheManager.set(user.email, user, yearTTL);

		return user;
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

	async getUserRole(userId: string) {
		return this.userRoleMappingRepo.find({
			where: {
				userId,
				archive: false
			},
			relations: ['role']
		});
	}
}
