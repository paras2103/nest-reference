import { Column, DeleteDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { Preference } from './preference.entity';
import { User } from '../../user/entities/user.entity';

@Entity('users_preferences')
@Unique(['userId', 'key'])
@Index(['userId'])
export class UsersPreferences {
	@PrimaryGeneratedColumn('uuid')
	id: string;

	@Index()
	@Column({ type: 'uuid', name: 'user_id', nullable: false })
	userId: string;

	@Column({ type: 'varchar', name: 'key', nullable: false })
	key: string;

	@Column({ type: 'varchar', name: 'value', nullable: false })
	value: string;

	@Column({ type: 'timestamp with time zone', name: 'created_at', nullable: false, default: () => 'CURRENT_TIMESTAMP' })
	createdAt: Date;

	@Column({ type: 'timestamp with time zone', name: 'updated_at', nullable: false, default: () => 'CURRENT_TIMESTAMP' })
	updatedAt: Date;

	@DeleteDateColumn({ type: 'timestamp with time zone', name: 'deleted_at', nullable: true })
	deletedAt: Date;

	// Relations
	@ManyToOne(() => Preference, (preference) => preference.key)
	@JoinColumn({
		name: 'key',
		referencedColumnName: 'key'
	})
	preference: Preference;

	@ManyToOne(() => User, (user) => user.id)
	@JoinColumn({
		name: 'user_id'
	})
	user: User;
}
