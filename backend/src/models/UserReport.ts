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
  HasMany,
  HasOne
} from 'sequelize-typescript';
import { User } from './User';
import { VehicleIssue } from './VehicleIssue';
import { MechanicRequest } from './MechanicRequest';
import { FlaggedUpload } from './FlaggedUpload';

@Table({
  tableName: 'user_reports',
  timestamps: false
})
export class UserReport extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  report_id!: string;

  @ForeignKey(() => User)
  @AllowNull(false)
  @Column(DataType.UUID)
  user_id!: string;

  @AllowNull(false)
  @Column(DataType.TEXT)
  image_url!: string;

  @ForeignKey(() => VehicleIssue)
  @Column(DataType.UUID)
  predicted_issue_id?: string;

  @Column(DataType.DECIMAL(5, 4))
  ai_confidence_score?: number;

  @Column(DataType.TEXT)
  user_description?: string;

  @Column(DataType.STRING(100))
  detected_component?: string;

  @CreatedAt
  @Default(DataType.NOW)
  @Column(DataType.DATE)
  upload_timestamp!: Date;

  @Default('pending')
  @Column(DataType.ENUM('pending', 'resolved', 'unresolved', 'mechanic_requested', 'in_progress', 'completed'))
  status!: string;

  @Column(DataType.TEXT)
  resolution_notes?: string;

  @Column(DataType.DATE)
  resolved_at?: Date;

  @Column(DataType.DECIMAL(10, 8))
  location_lat?: number;

  @Column(DataType.DECIMAL(11, 8))
  location_long?: number;

  @Default(false)
  @Column(DataType.BOOLEAN)
  is_flagged!: boolean;

  // Associations
  @BelongsTo(() => User, 'user_id')
  user!: User;

  @BelongsTo(() => VehicleIssue, 'predicted_issue_id')
  predicted_issue?: VehicleIssue;

  @HasMany(() => MechanicRequest, 'report_id')
  mechanic_requests!: MechanicRequest[];

  @HasOne(() => FlaggedUpload, 'report_id')
  flagged_upload?: FlaggedUpload;
}
