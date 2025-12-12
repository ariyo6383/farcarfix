import {
  Table,
  Column,
  Model,
  DataType,
  PrimaryKey,
  Default,
  AllowNull,
  CreatedAt,
  UpdatedAt,
  HasMany
} from 'sequelize-typescript';
import { UserReport } from './UserReport';

export interface RepairStep {
  step_no: number;
  description: string;
  image_url?: string;
  tip?: string;
}

@Table({
  tableName: 'vehicle_issues',
  timestamps: true
})
export class VehicleIssue extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  issue_id!: string;

  @AllowNull(false)
  @Column(DataType.STRING(100))
  component_name!: string;

  @AllowNull(false)
  @Column(DataType.STRING(255))
  issue_name!: string;

  @AllowNull(false)
  @Column(DataType.TEXT)
  cause_description!: string;

  @AllowNull(false)
  @Column(DataType.JSONB)
  repair_steps!: RepairStep[];

  @Column(DataType.ARRAY(DataType.TEXT))
  reference_images!: string[];

  @AllowNull(false)
  @Column(DataType.ENUM('low', 'medium', 'high'))
  severity_level!: 'low' | 'medium' | 'high';

  @Default(false)
  @Column(DataType.BOOLEAN)
  danger_alert!: boolean;

  @Column(DataType.DECIMAL(10, 2))
  estimated_cost_min?: number;

  @Column(DataType.DECIMAL(10, 2))
  estimated_cost_max?: number;

  @Column(DataType.INTEGER)
  estimated_time_minutes?: number;

  @Column(DataType.ARRAY(DataType.TEXT))
  keywords!: string[];

  @Default(true)
  @Column(DataType.BOOLEAN)
  is_active!: boolean;

  @CreatedAt
  @Column(DataType.DATE)
  created_at!: Date;

  @UpdatedAt
  @Column(DataType.DATE)
  updated_at!: Date;

  // Associations
  @HasMany(() => UserReport, 'predicted_issue_id')
  user_reports!: UserReport[];
}
