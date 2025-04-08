import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

import { User } from './user.entity';
import { Team } from './team.entity';

@Entity('user_team_mapping')
export class UserTeamMapping {
	@PrimaryGeneratedColumn('uuid')
	id: string;

	@Column({ type: 'uuid', name: 'user_id', nullable: false })
	userId: string;

	@Column({ type: 'uuid', name: 'team_id', nullable: false })
	teamId: string;

	@Column({ type: 'timestamp with time zone', name: 'created_at', nullable: false, default: () => 'CURRENT_TIMESTAMP' })
	createdAt: Date;

	@Column({ type: 'timestamp with time zone', name: 'updated_at', nullable: false, default: () => 'CURRENT_TIMESTAMP' })
	updatedAt: Date;

	@Column({ type: 'timestamp with time zone', name: 'deleted_at', nullable: true })
	deletedAt: Date;

	@ManyToOne(() => User, (user) => user.userTeamMappings)
	@JoinColumn({
		name: 'user_id'
	})
	user: User;

	@ManyToOne(() => Team, (team) => team.userTeamMappings)
	@JoinColumn({
		name: 'team_id'
	})
	team: Team;
}
