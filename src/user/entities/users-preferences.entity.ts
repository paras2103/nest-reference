import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Preferences } from './preference.entity';

@Entity('users_preferences')
export class UsersPreferences {
	@PrimaryGeneratedColumn('uuid')
	id: string;

	@Index()
	@Column({ type: 'uuid', name: 'user_id', nullable: false })
	userId: string;

	@Column({ type: 'varchar', name: 'preference_key', nullable: false })
	preference_key: string;

	@Column({ type: 'text', name: 'preference_value', nullable: false })
	preference_value: string;
	@Column({ type: 'timestamp with time zone', name: 'created_at', nullable: false, default: () => 'CURRENT_TIMESTAMP' })
	createdAt: Date;

	@Column({ type: 'timestamp with time zone', name: 'updated_at', nullable: false, default: () => 'CURRENT_TIMESTAMP' })
	updatedAt: Date;

	@Column({ type: 'timestamp with time zone', name: 'deleted_at', nullable: true })
	deletedAt: Date;

	// Relations
	@ManyToOne(() => Preferences, (role) => role.usersPreferences)
	@JoinColumn({
		name: 'preference_key'
	})
	preferences: Preferences;
}
