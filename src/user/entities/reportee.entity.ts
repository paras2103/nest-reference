import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

import { User } from './user.entity';

@Entity('reportee')
export class Reportee {
	@PrimaryGeneratedColumn('uuid')
	id: string;

	@Column({ type: 'uuid', name: 'member_id', nullable: false })
	memberId: string;

	@Column({ type: 'uuid', name: 'reportee_id', nullable: false })
	reporteeId: string;

	@Column({ type: 'boolean', nullable: false, default: false })
	archive: boolean;

	@Column({ type: 'timestamp with time zone', name: 'created_at', nullable: false, default: () => 'CURRENT_TIMESTAMP' })
	createdAt: Date;

	@Column({ type: 'timestamp with time zone', name: 'updated_at', nullable: false, default: () => 'CURRENT_TIMESTAMP' })
	updatedAt: Date;

	@Column({ type: 'timestamp with time zone', name: 'deleted_at', nullable: true })
	deletedAt: Date;

	@ManyToOne(() => User, (user) => user.reporteeDetails)
	@JoinColumn({
		name: 'reportee_id',
		referencedColumnName: 'id'
	})
	reporteeUser: User;
}
