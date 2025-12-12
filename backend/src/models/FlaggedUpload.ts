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
  CreatedAt
} from 'sequelize-typescript';
import { User } from './User';
import { UserReport } from './UserReport';

@Table({
  tableName: 'flagged_uploads',
  timestamps: false
})
export class FlaggedUpload extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  flag_id!: string;

  @ForeignKey(() => User)
  @AllowNull(false)
  @Column(DataType.UUID)
  user_id!: string;

  @ForeignKey(() => UserReport)
  @Column(DataType.UUID)
  report_id?: string;

  @AllowNull(false)
  @Column(DataType.TEXT)
  image_url!: string;

  @AllowNull(false)
  @Column(DataType.STRING(255))
  reason!: string;

  @Column(DataType.ENUM('non_vehicle_image', 'blurry', 'unclear_component', 'inappropriate', 'duplicate', 'low_quality'))
  reason_category?: string;

  @Column(DataType.DECIMAL(5, 4))
  ai_detection_confidence?: number;

  @Default('system')
  @Column(DataType.ENUM('system', 'user', 'admin', 'mechanic'))
  flagged_by!: string;

  @Default('pending')
  @Column(DataType.ENUM('pending', 'reviewed', 'approved', 'rejected'))
  status!: string;

  @Column(DataType.TEXT)
  admin_notes?: string;

  @CreatedAt
  @Default(DataType.NOW)
  @Column(DataType.DATE)
  timestamp!: Date;

  @Column(DataType.DATE)
  reviewed_at?: Date;

  @Column(DataType.UUID)
  reviewed_by?: string;

  // Associations
  @BelongsTo(() => User, 'user_id')
  user!: User;

  @BelongsTo(() => UserReport, 'report_id')
  report?: UserReport;
}
