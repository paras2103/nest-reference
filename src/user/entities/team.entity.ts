import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { UserTeamMapping } from './user-team.entity';

@Entity('teams')
export class Team {
	@PrimaryGeneratedColumn('uuid')
	id: string;

	@Column({ type: 'text', nullable: false })
	name: string;

	@Column({ type: 'text', unique: true, nullable: false })
	code: string;

	@OneToMany(() => UserTeamMapping, (userTeamMapping) => userTeamMapping.user)
	userTeamMappings: UserTeamMapping[];
}
