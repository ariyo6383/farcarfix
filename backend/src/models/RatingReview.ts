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
  UpdatedAt
} from 'sequelize-typescript';
import { MechanicRequest } from './MechanicRequest';
import { User } from './User';
import { Mechanic } from './Mechanic';

@Table({
  tableName: 'ratings_reviews',
  timestamps: true
})
export class RatingReview extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  review_id!: string;

  @ForeignKey(() => MechanicRequest)
  @AllowNull(false)
  @Column(DataType.UUID)
  request_id!: string;

  @ForeignKey(() => User)
  @AllowNull(false)
  @Column(DataType.UUID)
  user_id!: string;

  @ForeignKey(() => Mechanic)
  @AllowNull(false)
  @Column(DataType.UUID)
  mechanic_id!: string;

  @AllowNull(false)
  @Column(DataType.INTEGER)
  rating!: number;

  @Column(DataType.TEXT)
  review_text?: string;

  @Column(DataType.INTEGER)
  response_time_rating?: number;

  @Column(DataType.INTEGER)
  professionalism_rating?: number;

  @Column(DataType.INTEGER)
  quality_rating?: number;

  @Default(true)
  @Column(DataType.BOOLEAN)
  would_recommend!: boolean;

  @CreatedAt
  @Column(DataType.DATE)
  created_at!: Date;

  @UpdatedAt
  @Column(DataType.DATE)
  updated_at!: Date;

  // Associations
  @BelongsTo(() => MechanicRequest, 'request_id')
  request!: MechanicRequest;

  @BelongsTo(() => User, 'user_id')
  user!: User;

  @BelongsTo(() => Mechanic, 'mechanic_id')
  mechanic!: Mechanic;
}
