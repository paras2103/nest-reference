import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

import { User } from './user.entity';

@Entity('report_reportee')
export class ReportReportee {
	@PrimaryGeneratedColumn('uuid')
	id: string;
	@Column({ type: 'uuid', name: 'manager_id', nullable: false })
	managerId: string;
	@Column({ type: 'uuid', name: 'reportee_id', nullable: false })
	reporteeId: string;
	@Column({ type: 'timestamp with time zone', name: 'created_at', nullable: false, default: () => 'CURRENT_TIMESTAMP' })
	createdAt: Date;
	@Column({ type: 'timestamp with time zone', name: 'updated_at', nullable: false, default: () => 'CURRENT_TIMESTAMP' })
	updatedAt: Date;

	@Column({ type: 'timestamp with time zone', name: 'deleted_at', nullable: true })
	deletedAt: Date;

	@ManyToOne(() => User, (user) => user.userReportManagers)
	@JoinColumn({
		name: 'manager_id',
		referencedColumnName: 'id'
	})
	userManager: User;
	@ManyToOne(() => User, (user) => user.userReportReportees)
	@JoinColumn({
		name: 'reportee_id',
		referencedColumnName: 'id'
	})
	userReportee: User;
}
