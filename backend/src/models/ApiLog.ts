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

@Table({
  tableName: 'api_logs',
  timestamps: false
})
export class ApiLog extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  log_id!: string;

  @AllowNull(false)
  @Column(DataType.STRING(255))
  endpoint!: string;

  @AllowNull(false)
  @Column(DataType.STRING(10))
  method!: string;

  @ForeignKey(() => User)
  @Column(DataType.UUID)
  user_id?: string;

  @Column(DataType.STRING(45))
  ip_address?: string;

  @Column(DataType.TEXT)
  user_agent?: string;

  @Column(DataType.JSONB)
  request_body?: any;

  @Column(DataType.INTEGER)
  response_status?: number;

  @Column(DataType.INTEGER)
  response_time_ms?: number;

  @Column(DataType.TEXT)
  error_message?: string;

  @CreatedAt
  @Default(DataType.NOW)
  @Column(DataType.DATE)
  timestamp!: Date;

  @Default(true)
  @Column(DataType.BOOLEAN)
  success!: boolean;

  // Associations
  @BelongsTo(() => User, 'user_id')
  user?: User;
}
