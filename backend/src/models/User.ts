import {
  Table,
  Column,
  Model,
  DataType,
  PrimaryKey,
  Default,
  AllowNull,
  Unique,
  CreatedAt,
  UpdatedAt,
  HasMany,
  BeforeCreate,
  BeforeUpdate
} from 'sequelize-typescript';
import bcrypt from 'bcrypt';
import { UserReport } from './UserReport';
import { MechanicRequest } from './MechanicRequest';
import { RatingReview } from './RatingReview';
import { FlaggedUpload } from './FlaggedUpload';

@Table({
  tableName: 'users',
  timestamps: true
})
export class User extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  user_id!: string;

  @Unique
  @AllowNull(false)
  @Column(DataType.STRING(255))
  email!: string;

  @AllowNull(false)
  @Column(DataType.STRING(255))
  password_hash!: string;

  @AllowNull(false)
  @Column(DataType.STRING(255))
  full_name!: string;

  @Column(DataType.STRING(20))
  phone?: string;

  @Column(DataType.TEXT)
  profile_image_url?: string;

  @Column(DataType.STRING(100))
  vehicle_make?: string;

  @Column(DataType.STRING(100))
  vehicle_model?: string;

  @Column(DataType.INTEGER)
  vehicle_year?: number;

  @Column(DataType.STRING(50))
  vehicle_vin?: string;

  @Column(DataType.DECIMAL(10, 8))
  location_lat?: number;

  @Column(DataType.DECIMAL(11, 8))
  location_long?: number;

  @Default(false)
  @Column(DataType.BOOLEAN)
  is_verified!: boolean;

  @Default(true)
  @Column(DataType.BOOLEAN)
  is_active!: boolean;

  @CreatedAt
  @Column(DataType.DATE)
  created_at!: Date;

  @UpdatedAt
  @Column(DataType.DATE)
  updated_at!: Date;

  @Column(DataType.DATE)
  last_login?: Date;

  // Associations
  @HasMany(() => UserReport, 'user_id')
  reports!: UserReport[];

  @HasMany(() => MechanicRequest, 'user_id')
  mechanic_requests!: MechanicRequest[];

  @HasMany(() => RatingReview, 'user_id')
  reviews!: RatingReview[];

  @HasMany(() => FlaggedUpload, 'user_id')
  flagged_uploads!: FlaggedUpload[];

  // Hash password before creating user
  @BeforeCreate
  @BeforeUpdate
  static async hashPassword(user: User) {
    if (user.changed('password_hash')) {
      const salt = await bcrypt.genSalt(10);
      user.password_hash = await bcrypt.hash(user.password_hash, salt);
    }
  }

  // Method to validate password
  async validatePassword(password: string): Promise<boolean> {
    return bcrypt.compare(password, this.password_hash);
  }

  // Method to get public profile (without sensitive data)
  toPublicJSON() {
    const { password_hash, ...publicData } = this.toJSON();
    return publicData;
  }
}
