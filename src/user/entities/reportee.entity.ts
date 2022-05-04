import { Column, Entity, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';

import { User } from './user.entity';

@Entity('reportee')
export class Reportee {
	@PrimaryGeneratedColumn('uuid')
	id: string;

	@Column({ type: 'uuid', nullable: false })
	memberId: string;

	@Column({ type: 'uuid', nullable: false })
	reporteeId: string;

	@Column({ type: 'boolean', nullable: false, default: false })
	archive: boolean;

	@Column({ type: 'timestamp with time zone', nullable: false, default: () => 'CURRENT_TIMESTAMP' })
	createdAt: Date;

	@Column({ type: 'timestamp with time zone', nullable: false, default: () => 'CURRENT_TIMESTAMP' })
	updatedAt: Date;

	@ManyToOne(() => User, (user) => user.reporteeDetails)
	@JoinColumn({
		name: 'reporteeId',
		referencedColumnName: 'id'
	})
	reporteeUser: User;
}
