import { Column, Entity, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';

import { User } from './user.entity';

@Entity('user_google_token')
export class UserGoogleToken {
	@PrimaryGeneratedColumn('uuid')
	id: string;

	@Column({ type: 'uuid', name: 'user_id', nullable: false })
	userId: string;

	@Column({ type: 'text', name: 'access_token', nullable: false })
	accessToken: string;

	@Column({ type: 'text', name: 'refresh_token', nullable: false })
	refreshToken: string;

	@Column({ type: 'timestamp with time zone', name: 'created_at', nullable: false, default: () => 'CURRENT_TIMESTAMP' })
	createdAt: Date;

	@Column({ type: 'timestamp with time zone', name: 'updated_at', nullable: false, default: () => 'CURRENT_TIMESTAMP' })
	updatedAt: Date;

	@Column({ type: 'timestamp with time zone', name: 'deleted_at' })
	deletedAt: Date;

	@ManyToOne(() => User, (user) => user.userGoogleTokens)
	@JoinColumn({
		name: 'user_id'
	})
	user: User;
}
