import { Column, Entity, PrimaryGeneratedColumn, OneToMany } from 'typeorm';

import { UserRoleMapping } from './user-role-mapping.entity';

@Entity('roles')
export class Role {
	@PrimaryGeneratedColumn('uuid')
	id: string;

	@Column({ type: 'text', unique: true, nullable: false })
	roleKey: string;

	@Column({ type: 'int', unique: true, nullable: false })
	roleCode: number;

	@Column({ type: 'text', nullable: false })
	roleTitle: string;

	@Column({ type: 'timestamp with time zone', nullable: false, default: () => 'CURRENT_TIMESTAMP' })
	createdAt: Date;

	@Column({ type: 'timestamp with time zone', nullable: false, default: () => 'CURRENT_TIMESTAMP' })
	updatedAt: Date;

	@Column({ type: 'boolean', nullable: false, default: false })
	archive: boolean;

	@OneToMany(() => UserRoleMapping, (userRoleMapping) => userRoleMapping.role)
	userRoleMappings: UserRoleMapping[];
}
