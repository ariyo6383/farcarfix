import {
  Table,
  Column,
  Model,
  DataType,
  PrimaryKey,
  Default,
  ForeignKey,
  BelongsTo,
  CreatedAt
} from 'sequelize-typescript';
import { User } from './User';
import { Mechanic } from './Mechanic';

@Table({
  tableName: 'notifications',
  timestamps: false
})
export default class Notification extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  notification_id!: string;

  @ForeignKey(() => User)
  @Column(DataType.UUID)
  user_id?: string;

  @ForeignKey(() => Mechanic)
  @Column(DataType.UUID)
  mechanic_id?: string;

  @Column(DataType.ENUM('report_update', 'mechanic_assigned', 'mechanic_arrived', 'job_completed', 'payment_received', 'review_received', 'system_alert'))
  type!: string;

  @Column(DataType.STRING(255))
  title!: string;

  @Column(DataType.TEXT)
  message!: string;

  @Column(DataType.UUID)
  related_id?: string;

  @Default(false)
  @Column(DataType.BOOLEAN)
  is_read!: boolean;

  @Default('normal')
  @Column(DataType.ENUM('low', 'normal', 'high', 'urgent'))
  priority!: string;

  @CreatedAt
  @Default(DataType.NOW)
  @Column(DataType.DATE)
  created_at!: Date;

  @Column(DataType.DATE)
  read_at?: Date;

  // Associations
  @BelongsTo(() => User, 'user_id')
  user?: User;

  @BelongsTo(() => Mechanic, 'mechanic_id')
  mechanic?: Mechanic;
}
