import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

import { User } from './user.entity';

export enum DeviceType {
	WEB = 'web',
	ANDROID = 'android',
	IOS = 'ios',
	IPAD = 'ipad'
}

@Entity('user_device')
export class UserDevice {
	@PrimaryGeneratedColumn('uuid')
	id: string;

	@Column({ type: 'uuid', name: 'user_id', nullable: false })
	userId: string;

	@Column({ type: 'enum', name: 'device_type', enum: DeviceType, default: DeviceType.WEB })
	deviceType: string;

	@Column({ type: 'text', name: 'device_token', nullable: false, default: DeviceType.WEB })
	deviceToken: string;

	@Column({ type: 'timestamp with time zone', name: 'created_at', nullable: false, default: () => 'CURRENT_TIMESTAMP' })
	createdAt: Date;

	@Column({ type: 'timestamp with time zone', name: 'updated_at', nullable: false, default: () => 'CURRENT_TIMESTAMP' })
	updatedAt: Date;

	@Column({ type: 'timestamp with time zone', name: 'deleted_at', nullable: true })
	deletedAt: Date;

	@Column({ type: 'boolean', nullable: false, default: false })
	archive: boolean;

	@ManyToOne(() => User, (user) => user.userDevices)
	@JoinColumn({
		name: 'user_id'
	})
	user: User;
}
