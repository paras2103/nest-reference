import { HttpException, HttpStatus, Injectable, UnprocessableEntityException } from '@nestjs/common';
import { UpdateUserDto } from './dto/update-user.dto';

import { InjectRepository } from '@nestjs/typeorm';
import { In, Raw, Repository, IsNull } from 'typeorm';

import { CreateUserDto } from './dto/create-user.dto';
import { FindUserListDto } from './dto/find-user-list.dto';

import { Reportee } from './entities/reportee.entity';
import { ReportReportee } from './entities/reports-reportee.entity';
import { Role } from './entities/role.entity';
import { UserDevice } from './entities/user-device.entity';
import { UserGoogleToken } from './entities/user-google-token.entity';
import { UserSalesforceToken } from './entities/user-salesforce-token.entity';
import { UserRoleMapping } from './entities/user-role-mapping.entity';
import { User } from './entities/user.entity';

import { keyBy } from '../helpers/common.helper';
import { toUserDto, toUserListDto } from './mapper';

import { RedisCacheService } from '../common/service/redis-cache.service';
import { Preference } from '../preference/entities/preference.entity';
import { UsersPreferences } from '../preference/entities/users-preferences.entity';
import { PreferenceService } from '../preference/preference.service';
import { UserUpdateDTO } from './dto/bulk-update-user.dto';
import { maskString } from 'src/helpers/mask.helper';
import { UserTeamMapping } from './entities/user-team.entity';
import { Team } from './entities/team.entity';
import { DataSource, Brackets } from 'typeorm';
import { OktaHelper } from 'src/helpers/okta.helper';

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
		@InjectRepository(UserSalesforceToken)
		private userSalesforceToken: Repository<UserSalesforceToken>,
		@InjectRepository(ReportReportee)
		private userReportReporteesRepo: Repository<ReportReportee>,
		@InjectRepository(UsersPreferences)
		private usersPreferencesRepo: Repository<UsersPreferences>,
		@InjectRepository(Preference)
		private preferencesRepo: Repository<Preference>,
		private readonly preferenceService: PreferenceService,
		@InjectRepository(Team)
		private teamRepo: Repository<Team>,
		@InjectRepository(UserTeamMapping)
		private userTeamMappingRepo: Repository<UserTeamMapping>,
		private dataSource: DataSource,
		private readonly oktaHelper: OktaHelper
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
		try {
			const dbUser = await this.findOneByEmail(createUserDto.email, false);
			if (dbUser) {
				throw new HttpException('User already exists.', HttpStatus.CONFLICT);
			}
		} catch (error) {
			if (error.status == 409) {
				throw new HttpException('User already exists.', HttpStatus.CONFLICT);
			}
		}

		const queryRunner = this.dataSource.createQueryRunner();

		await queryRunner.connect();
		await queryRunner.startTransaction();
		try {
			await this.oktaHelper.createUser(createUserDto.name, createUserDto.email, createUserDto.password);
			const user = this.userRepo.create(createUserDto);
			await this.userRepo.save(user);

			const [roles, teams] = await Promise.all([
				this.createUserRole(user.id, createUserDto.roleCodes),
				this.createUserTeam(user.id, createUserDto.team)
			]);
			await queryRunner.commitTransaction();
			return {
				message: 'User added successfully',
				user: toUserDto(user, [], roles, [], [], [], teams)
			};
		} catch (error) {
			await queryRunner.rollbackTransaction();
			throw new HttpException(
				{ error: error.response, message: 'Unprocessable entity. User creation failed.', messages: [] },
				HttpStatus.UNPROCESSABLE_ENTITY
			);
		} finally {
			await queryRunner.release();
		}
	}

	private async createUserTeam(userId: string, team: string[]) {
		const userTeams = await this.teamRepo.find({
			where: {
				code: In(team)
			}
		});
		if (!userTeams) {
			throw new HttpException('Team not found.', HttpStatus.BAD_REQUEST);
		}
		const userTeamObj = userTeams.map((team) =>
			this.userTeamMappingRepo.create({
				userId,
				teamId: team.id
			})
		);
		await this.userTeamMappingRepo.save(userTeamObj);
		const teams = this.userTeamMappingRepo.find({
			where: {
				userId
			},
			relations: ['team']
		});
		return teams;
	}

	private async createUserRole(userId: string, roleCodes: number[]) {
		const userRoles = await this.roleRepo.find({
			where: {
				roleCode: In(roleCodes),
				archive: false
			}
		});
		if (!userRoles) {
			throw new HttpException('Role not found.', HttpStatus.BAD_REQUEST);
		}
		const userRoleObj = userRoles.map((role) =>
			this.userRoleMappingRepo.create({
				userId,
				roleId: role.id
			})
		);
		await this.userRoleMappingRepo.save(userRoleObj);
		const roles = this.userRoleMappingRepo.find({
			where: {
				userId,
				archive: false
			},
			relations: ['role']
		});
		return roles;
	}

	async update(updateUserDto: UpdateUserDto, userDTO: (User & { userId: string }) | { userId: string }) {
		try {
			const { userId } = userDTO;
			const { preferences, mobile, ...toUpdateUserData } = updateUserDto;
			if (preferences) {
				await this._setUsersPreferences(preferences, userId);
			}
			const payload: {
				hasCalendarAccess?: boolean;
				imageUrl?: string;
				designation?: string;
				linkedin_url?: string;
				affinity_api_key?: string;
			} = {
				linkedin_url: toUpdateUserData.linkedinUrl ?? undefined,
				designation: toUpdateUserData.designation ?? undefined,
				imageUrl: toUpdateUserData.imageUrl ?? undefined,
				...(mobile?.number && { mobile: mobile.number, countryCode: mobile.countryCode })
			};
			if (toUpdateUserData.affinityApiKey) {
				payload.affinity_api_key = Buffer.from(`:${toUpdateUserData.affinityApiKey}`).toString('base64');
			}
			const user = await this.userRepo.save({
				id: userId,
				...payload
			});
			if (!user) {
				throw new HttpException('User not found.', HttpStatus.BAD_REQUEST);
			}

			await this.cacheManager.del(userId);
			const userData = await this.findOne(userId, true, { maskAffinityKey: true });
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

	async bulkUpdate(updateUserDto: UserUpdateDTO[]) {
		try {
			for (const userDataToUpdate of updateUserDto) {
				const { preferences, mobile, userId, ...toUpdateUserData } = userDataToUpdate;
				if (preferences) {
					await this._setUsersPreferences(preferences, userId);
				}
				const payload: {
					hasCalendarAccess?: boolean;
					imageUrl?: string;
					designation?: string;
					linkedin_url?: string;
					affinity_api_key?: string;
				} = {
					linkedin_url: toUpdateUserData.linkedinUrl ?? undefined,
					hasCalendarAccess: toUpdateUserData.hasCalendarAccess ?? undefined,
					designation: toUpdateUserData.designation ?? undefined,
					imageUrl: toUpdateUserData.imageUrl ?? undefined,
					...(mobile?.number && { mobile: mobile.number, countryCode: mobile.countryCode })
				};
				if (toUpdateUserData.affinityApiKey) {
					payload.affinity_api_key = Buffer.from(`:${toUpdateUserData.affinityApiKey}`).toString('base64');
				}
				const user = await this.userRepo.save({
					id: userId,
					...payload
				});
				if (!user) {
					console.log('User id not found : ', userId);
				}

				await this.cacheManager.del(userId);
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
		const qb = this.userRepo.createQueryBuilder('user');

		if (!query.allUsers) {
			qb.where('user.archive = false');
		}

		qb.leftJoinAndSelect('user.reporteeDetails', 'reporteeDetails')
			.leftJoinAndSelect('reporteeDetails.reporteeUser', 'reporteeUser')
			.leftJoinAndSelect('user.userReportReportees', 'userReportReportees')
			.leftJoinAndSelect('userReportReportees.userReportee', 'userReportee')
			.leftJoinAndSelect('user.usersPreferences', 'usersPreferences');

		if (query.roles) {
			qb.innerJoinAndSelect('user.userRoleMappings', 'userRoleMappings', 'userRoleMappings.archive = false').innerJoinAndSelect(
				'userRoleMappings.role',
				'role',
				'role.archive = false AND role.roleKey IN (:...roles)',
				{
					roles: query.roles
				}
			);
		}

		if (query.team) {
			qb.leftJoinAndSelect('user.userTeamMappings', 'userTeamMappings', 'userTeamMappings.deleted_at IS NULL')
				.leftJoinAndSelect('userTeamMappings.team', 'team')
				.andWhere(
					new Brackets((qb) => {
						qb.where('team.code IN (:...teamCodes)', { teamCodes: query.team }).orWhere(
							'team.code IS NULL AND :includeIn = ANY(:teamCodes)',
							{
								includeIn: 'in',
								teamCodes: query.team
							}
						);
					})
				);
		}

		const dbUsers = await qb.getMany();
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

	async findOne(userId: string, cache = true, optionalParams: { maskAffinityKey?: boolean } = {}) {
		if (cache) {
			const cacheUser = await this.cacheManager.get(userId);
			if (cacheUser) {
				if (optionalParams.maskAffinityKey) {
					cacheUser.affinity_api_key = maskString(Buffer.from(cacheUser.affinity_api_key, 'base64').toString('ascii'));
				}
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

		const [reporteeList, roles, devices, reportReportees, preferences, team] = await Promise.all([
			this.getReporteeList(dbUser.id),
			this.getUserRole(dbUser.id),
			this.getUserDevices(dbUser.id),
			this.getUserReportReportees(dbUser.id),
			this.getUserPreferences(dbUser.id),
			this.getUserTeam(dbUser.id)
		]);
		const user = toUserDto(dbUser, reporteeList, roles, devices, reportReportees, preferences, team);

		const yearTTL = 365 * 24 * 60 * 60;
		await this.cacheManager.set(user.userId, user, yearTTL);
		await this.cacheManager.set(user.email, user, yearTTL);
		if (optionalParams.maskAffinityKey) {
			user.affinity_api_key = maskString(Buffer.from(user.affinity_api_key, 'base64').toString('ascii'));
		}
		return user;
	}

	async findOneByEmail(email: string, cache = true) {
		email = email?.toLowerCase();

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
				managerId: userId,
				deletedAt: IsNull()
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

	async getUserTeam(userId: string) {
		return this.userTeamMappingRepo.find({
			where: {
				userId
			},
			relations: ['team']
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

	async deleteUserSalesforceToken(salesforceTokenId: string) {
		return this.userSalesforceToken.delete({
			id: salesforceTokenId
		});
	}

	async saveUserSalesforceToken(userId: string, accessToken: string, refreshToken: string) {
		return this.userSalesforceToken.save({
			userId,
			accessToken,
			refreshToken
		});
	}

	async updateUserSalesforceToken(userId: string, accessToken: string) {
		const userSalesforceToken = await this.userSalesforceToken.findOne({
			where: {
				userId
			}
		});

		userSalesforceToken.accessToken = accessToken;
		userSalesforceToken.updatedAt = new Date();

		await this.userSalesforceToken.save(userSalesforceToken);
	}
}
