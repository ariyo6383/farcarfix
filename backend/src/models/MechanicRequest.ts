import {
  Table,
  Column,
  Model,
  DataType,
  PrimaryKey,
  Default,
  AllowNull,
  ForeignKey,
  BelongsTo,
  CreatedAt,
  UpdatedAt,
  HasOne
} from 'sequelize-typescript';
import { UserReport } from './UserReport';
import { User } from './User';
import { Mechanic } from './Mechanic';
import { RatingReview } from './RatingReview';

@Table({
  tableName: 'mechanic_requests',
  timestamps: true
})
export class MechanicRequest extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  request_id!: string;

  @ForeignKey(() => UserReport)
  @AllowNull(false)
  @Column(DataType.UUID)
  report_id!: string;

  @ForeignKey(() => User)
  @AllowNull(false)
  @Column(DataType.UUID)
  user_id!: string;

  @ForeignKey(() => Mechanic)
  @Column(DataType.UUID)
  mechanic_id?: string;

  @Default('pending')
  @Column(DataType.ENUM('pending', 'accepted', 'rejected', 'in_progress', 'completed', 'cancelled'))
  status!: string;

  @Default('normal')
  @Column(DataType.ENUM('low', 'normal', 'high', 'emergency'))
  urgency_level!: string;

  @AllowNull(false)
  @Column(DataType.DECIMAL(10, 8))
  location_lat!: number;

  @AllowNull(false)
  @Column(DataType.DECIMAL(11, 8))
  location_long!: number;

  @Column(DataType.TEXT)
  location_address?: string;

  @Column(DataType.DATE)
  estimated_arrival_time?: Date;

  @Column(DataType.DATE)
  actual_arrival_time?: Date;

  @Column(DataType.DATE)
  completion_time?: Date;

  @Column(DataType.DECIMAL(10, 2))
  cost_estimate?: number;

  @Column(DataType.DECIMAL(10, 2))
  final_cost?: number;

  @Default('pending')
  @Column(DataType.ENUM('pending', 'paid', 'refunded', 'cancelled'))
  payment_status!: string;

  @Column(DataType.TEXT)
  user_notes?: string;

  @Column(DataType.TEXT)
  mechanic_notes?: string;

  @CreatedAt
  @Column(DataType.DATE)
  created_at!: Date;

  @UpdatedAt
  @Column(DataType.DATE)
  updated_at!: Date;

  // Associations
  @BelongsTo(() => UserReport, 'report_id')
  report!: UserReport;

  @BelongsTo(() => User, 'user_id')
  user!: User;

  @BelongsTo(() => Mechanic, 'mechanic_id')
  mechanic?: Mechanic;

  @HasOne(() => RatingReview, 'request_id')
  review?: RatingReview;
}
