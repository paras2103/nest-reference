import { HttpException, HttpStatus, Injectable, UnprocessableEntityException } from '@nestjs/common';
import { UpdateUserDto } from './dto/update-user.dto';

import { InjectRepository } from '@nestjs/typeorm';
import { In, Raw, Repository } from 'typeorm';

import { CreateUserDto } from './dto/create-user.dto';
import { FindUserListDto } from './dto/find-user-list.dto';

import { Reportee } from './entities/reportee.entity';
import { ReportReportee } from './entities/reports-reportee.entity';
import { Role } from './entities/role.entity';
import { UserDevice } from './entities/user-device.entity';
import { UserGoogleToken } from './entities/user-google-token.entity';
import { UserRoleMapping } from './entities/user-role-mapping.entity';
import { User } from './entities/user.entity';

import { toUserDto, toUserListDto } from './mapper';
import { keyBy } from '../helpers/common.helper';

import { RedisCacheService } from '../common/service/redis-cache.service';
import { Preference } from '../preference/entities/preference.entity';
import { UsersPreferences } from '../preference/entities/users-preferences.entity';
import { PreferenceService } from '../preference/preference.service';
import { BulkUpdateDTO } from './dto/bulk-update-user.dto';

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
		private userRoleMappingRepo: Repository<UserRoleMapping>,
		@InjectRepository(UserDevice)
		private userDeviceRepo: Repository<UserDevice>,
		@InjectRepository(UserGoogleToken)
		private userGoogleToken: Repository<UserGoogleToken>,
		@InjectRepository(ReportReportee)
		private userReportReporteesRepo: Repository<ReportReportee>,
		@InjectRepository(UsersPreferences)
		private usersPreferencesRepo: Repository<UsersPreferences>,
		@InjectRepository(Preference)
		private preferencesRepo: Repository<Preference>,
		private readonly preferenceService: PreferenceService
	) {}

	async checkUserById(userId: string) {
		const user = await this.userRepo.findOne({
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
		const dbUser = await this.findOneByEmail(createUserDto.email);
		if (dbUser) {
			throw new HttpException('User already exists.', HttpStatus.BAD_REQUEST);
		}

		const user = this.userRepo.create(createUserDto);
		await this.userRepo.save(user);

		const roles = await this.getUserRole(user.id);

		return {
			message: 'User added successfully',
			user: toUserDto(user, [], roles, [], [], [])
		};
	}
	async update(updateUserDto: UpdateUserDto, currentUser: User & { userId: string }) {
		try {
			const { preferences, mobile, ...toUpdateUserData } = updateUserDto;
			if (preferences) {
				await this._setUsersPreferences(preferences, currentUser.userId);
			}
			const payload = {
				linkedin_url: toUpdateUserData.linkedinUrl,
				designation: toUpdateUserData.designation,
				affinity_api_key: toUpdateUserData.affinityApiKey,
				imageUrl: toUpdateUserData.imageUrl,
				...(mobile?.number && { mobile: mobile.number, countryCode: mobile.countryCode })
			};
			const user = await this.userRepo.save({
				id: currentUser.userId,
				...payload
			});
			if (!user) {
				throw new HttpException('User not found.', HttpStatus.BAD_REQUEST);
			}

			await this.cacheManager.del(currentUser.userId);
			const userData = await this.findOne(currentUser.userId);
			return {
				message: 'User updated successfully',
				user: userData
			};
		} catch (error) {
			if (error.status === 422) {
				throw new HttpException(
					{ error: error.response, message: 'Unprocessable entity', messages: [] },
					HttpStatus.UNPROCESSABLE_ENTITY
				);
			}
			throw new HttpException(error, HttpStatus.BAD_REQUEST);
		}
	}

	async bulkUpdate(updateUserDto: BulkUpdateDTO) {
		try {
			for (const userDataToUpdate of updateUserDto.users) {
				const { preferences, mobile, userId, ...toUpdateUserData } = userDataToUpdate;
				if (preferences) {
					await this._setUsersPreferences(preferences, userId);
				}
				const payload = {
					linkedin_url: toUpdateUserData.linkedinUrl,
					has_calendar_access: toUpdateUserData.hasCalendarAccess,
					designation: toUpdateUserData.designation,
					affinity_api_key: toUpdateUserData.affinityApiKey,
					imageUrl: toUpdateUserData.imageUrl,
					...(mobile?.number && { mobile: mobile.number, countryCode: mobile.countryCode })
				};

				const user = await this.userRepo.save({
					id: userId,
					...payload
				});
				if (!user) {
					console.log('User id not found : ', userId);
				}

				await this.cacheManager.del(userId);
				const userData = await this.findOne(userId);
				return {
					message: 'User updated successfully',
					user: userData
				};
			}
		} catch (error) {
			if (error.status === 422) {
				throw new HttpException(
					{ error: error.response, message: 'Unprocessable entity', messages: [] },
					HttpStatus.UNPROCESSABLE_ENTITY
				);
			}
			throw new HttpException(error, HttpStatus.BAD_REQUEST);
		}
	}

	private async _setUsersPreferences(preferences: Preference, userId: string) {
		const dbPreferences = await this.preferencesRepo.find();
		const dbPreferencesByKey = keyBy(dbPreferences, 'key');
		const processedPreferences: [string, string | boolean][] = Object.entries(preferences);
		const errorMessages = this.preferenceService.validate(dbPreferencesByKey, processedPreferences);

		if (Object.keys(errorMessages).length > 0) {
			throw new UnprocessableEntityException(errorMessages);
		}
		for (const [key, value] of processedPreferences) {
			await this.usersPreferencesRepo.upsert(
				{
					userId,
					key: dbPreferencesByKey[key],
					value: value as string
				},
				['userId', 'key']
			);
		}
	}

	async find(query: FindUserListDto) {
		const relations = [
			'reporteeDetails',
			'reporteeDetails.reporteeUser',
			'userReportReportees',
			'userReportReportees.userReportee',
			'usersPreferences'
		];
		const whereQuery = query.roles
			? {
					archive: false,
					userRoleMappings: {
						role: { roleKey: In(query.roles) }
					}
			  }
			: { archive: false };

		if (query.roles) {
			relations.push('userRoleMappings.role');
		}

		const dbUsers = await this.userRepo.find({
			where: whereQuery,
			relations
		});

		return toUserListDto(dbUsers);
	}

	async findAll() {
		const dbUsers = await this.userRepo.find({
			relations: [
				'reporteeDetails',
				'reporteeDetails.reporteeUser',
				'userReportReportees',
				'userReportReportees.userReportee',
				'usersPreferences.preference'
			]
		});
		return toUserListDto(dbUsers);
	}

	async findOne(userId: string, cache = true) {
		if (cache) {
			const cacheUser = await this.cacheManager.get(userId);
			if (cacheUser) {
				return cacheUser;
			}
		}

		const dbUser = await this.userRepo.findOne({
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

		const [reporteeList, roles, devices, reportReportees, preferences] = await Promise.all([
			this.getReporteeList(dbUser.id),
			this.getUserRole(dbUser.id),
			this.getUserDevices(dbUser.id),
			this.getUserReportReportees(dbUser.id),
			this.getUserPreferences(dbUser.id)
		]);
		const user = toUserDto(dbUser, reporteeList, roles, devices, reportReportees, preferences);

		const yearTTL = 365 * 24 * 60 * 60;
		await this.cacheManager.set(user.userId, user, yearTTL);
		await this.cacheManager.set(user.email, user, yearTTL);

		return user;
	}

	async findOneByEmail(email: string, cache = true) {
		if (cache) {
			const cacheUser = await this.cacheManager.get(email);
			if (cacheUser) {
				return cacheUser;
			}
		}

		const dbUser = await this.userRepo.findOne({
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

		const user = await this.findOne(dbUser.id);
		return user;
	}

	async findOneByName(name: string) {
		const dbUser = await this.userRepo.findOne({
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

		const user = await this.findOne(dbUser.id);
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

	async getUserDevices(userId: string) {
		return this.userDeviceRepo.find({
			where: {
				userId,
				archive: false
			}
		});
	}

	async getUserReportReportees(userId: string) {
		return this.userReportReporteesRepo.find({
			where: {
				managerId: userId
			},
			relations: ['userReportee']
		});
	}

	async getUserPreferences(userId: string) {
		return this.usersPreferencesRepo.find({
			where: {
				userId
			}
		});
	}

	async findOrCreateUserDevice(userId: string, deviceToken: string, deviceType: string) {
		const dbDevice = await this.userDeviceRepo.findOne({
			where: {
				userId,
				deviceToken
			}
		});

		if (dbDevice) {
			return dbDevice;
		}

		return this.userDeviceRepo.save({
			userId,
			deviceToken,
			deviceType
		});
	}

	async saveUserGoogleToken(userId: string, accessToken: string, refreshToken: string) {
		await this.userGoogleToken.delete({
			userId
		});

		return this.userGoogleToken.save({
			userId,
			accessToken,
			refreshToken
		});
	}

	async updateUserGoogleToken(userId: string, accessToken: string) {
		const userGoogleToken = await this.userGoogleToken.findOne({
			where: {
				userId
			}
		});
		userGoogleToken.accessToken = accessToken;
		userGoogleToken.updatedAt = new Date();

		await this.userGoogleToken.save(userGoogleToken);
	}

	async getUserGoogleToken(userId: string) {
		return this.userGoogleToken.findOne({
			where: {
				userId
			}
		});
	}

	async deleteUserGoogleToken(userId: string) {
		return this.userGoogleToken.delete({
			userId
		});
	}
}
