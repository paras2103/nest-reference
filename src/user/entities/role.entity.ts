import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';

import { UserRoleMapping } from './user-role-mapping.entity';

@Entity('roles')
export class Role {
	@PrimaryGeneratedColumn('uuid')
	id: string;

	@Column({ type: 'text', name: 'role_key', unique: true, nullable: false })
	roleKey: string;

	@Column({ type: 'int', name: 'role_code', unique: true, nullable: false })
	roleCode: number;

	@Column({ type: 'text', name: 'role_title', nullable: false })
	roleTitle: string;

	@Column({ type: 'timestamp with time zone', name: 'created_at', nullable: false, default: () => 'CURRENT_TIMESTAMP' })
	createdAt: Date;

	@Column({ type: 'timestamp with time zone', name: 'updated_at', nullable: false, default: () => 'CURRENT_TIMESTAMP' })
	updatedAt: Date;

	@Column({ type: 'boolean', nullable: false, default: false })
	archive: boolean;

	@Column({ type: 'timestamp with time zone', name: 'deleted_at', nullable: true })
	deletedAt: Date;

	@OneToMany(() => UserRoleMapping, (userRoleMapping) => userRoleMapping.role)
	userRoleMappings: UserRoleMapping[];
}
