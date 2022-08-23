import { Column, Entity, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';

import { User } from './user.entity';
import { Role } from './role.entity';

@Entity('user_role_mapping')
export class UserRoleMapping {
	@PrimaryGeneratedColumn('uuid')
	id: string;

	@Column({ type: 'uuid', name: 'user_id', nullable: false })
	userId: string;

	@Column({ type: 'uuid', name: 'role_id', nullable: false })
	roleId: string;

	@Column({ type: 'timestamp with time zone', name: 'created_at', nullable: false, default: () => 'CURRENT_TIMESTAMP' })
	createdAt: Date;

	@Column({ type: 'timestamp with time zone', name: 'updated_at', nullable: false, default: () => 'CURRENT_TIMESTAMP' })
	updatedAt: Date;

	@Column({ type: 'boolean', nullable: false, default: false })
	archive: boolean;

	@ManyToOne(() => User, (user) => user.userRoleMappings)
	@JoinColumn({
		name: 'user_id'
	})
	user: User;

	@ManyToOne(() => Role, (role) => role.userRoleMappings)
	@JoinColumn({
		name: 'role_id'
	})
	role: Role;
}
