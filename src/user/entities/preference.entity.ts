import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { UsersPreferences } from './users-preferences.entity';

@Entity('preferences')
export class Preferences {
	@PrimaryGeneratedColumn('uuid')
	id: string;
	@Column({ type: 'varchar', name: 'key', unique: true, nullable: false })
	key: string;

	@Column({ type: 'varchar', name: 'name', nullable: false, unique: true })
	name: string;
	@Column({ type: 'varchar', name: 'description', nullable: false })
	description: string;
	@Column({ type: 'enum', name: 'data_type', nullable: false, default: "'text'", enum: ['boolean', 'text', 'varchar', 'object'] })
	data_type: string;

	@Column({ type: 'timestamp with time zone', name: 'created_at', nullable: false, default: () => 'CURRENT_TIMESTAMP' })
	createdAt: Date;

	@Column({ type: 'timestamp with time zone', name: 'updated_at', nullable: false, default: () => 'CURRENT_TIMESTAMP' })
	updatedAt: Date;

	@Column({ type: 'timestamp with time zone', name: 'deleted_at', nullable: true })
	deletedAt: Date;

	// Relations
	@OneToMany(() => UsersPreferences, (usersPreferences) => usersPreferences.preferences)
	usersPreferences: UsersPreferences[];
}
