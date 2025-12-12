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
import { MechanicRequest } from './MechanicRequest';
import { RatingReview } from './RatingReview';

interface Certification {
  name: string;
  issuer: string;
  date: string;
  expiry?: string;
}

interface InsuranceDetails {
  provider: string;
  policy_number: string;
  coverage_amount: number;
  expiry_date: string;
}

@Table({
  tableName: 'mechanics',
  timestamps: true
})
export class Mechanic extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  mechanic_id!: string;

  @AllowNull(false)
  @Column(DataType.STRING(255))
  name!: string;

  @Unique
  @AllowNull(false)
  @Column(DataType.STRING(255))
  email!: string;

  @AllowNull(false)
  @Column(DataType.STRING(255))
  password_hash!: string;

  @AllowNull(false)
  @Column(DataType.STRING(20))
  phone!: string;

  @Column(DataType.ARRAY(DataType.TEXT))
  expertise!: string[];

  @Column(DataType.JSONB)
  certifications?: Certification[];

  @AllowNull(false)
  @Column(DataType.DECIMAL(10, 8))
  location_lat!: number;

  @AllowNull(false)
  @Column(DataType.DECIMAL(11, 8))
  location_long!: number;

  @Default(50.0)
  @Column(DataType.DECIMAL(5, 2))
  service_radius_km!: number;

  @Default('available')
  @Column(DataType.ENUM('available', 'busy', 'offline', 'on_call'))
  availability_status!: string;

  @Default(0.00)
  @Column(DataType.DECIMAL(3, 2))
  rating!: number;

  @Default(0)
  @Column(DataType.INTEGER)
  total_jobs!: number;

  @Column(DataType.TEXT)
  profile_image_url?: string;

  @Column(DataType.STRING(255))
  business_name?: string;

  @Column(DataType.STRING(100))
  license_number?: string;

  @Column(DataType.JSONB)
  insurance_details?: InsuranceDetails;

  @Column(DataType.DECIMAL(10, 2))
  hourly_rate?: number;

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
  last_active?: Date;

  // Associations
  @HasMany(() => MechanicRequest, 'mechanic_id')
  requests!: MechanicRequest[];

  @HasMany(() => RatingReview, 'mechanic_id')
  reviews!: RatingReview[];

  // Hash password before creating mechanic
  @BeforeCreate
  @BeforeUpdate
  static async hashPassword(mechanic: Mechanic) {
    if (mechanic.changed('password_hash')) {
      const salt = await bcrypt.genSalt(10);
      mechanic.password_hash = await bcrypt.hash(mechanic.password_hash, salt);
    }
  }

  // Method to validate password
  async validatePassword(password: string): Promise<boolean> {
    return bcrypt.compare(password, this.password_hash);
  }

  // Method to get public profile
  toPublicJSON() {
    const { password_hash, ...publicData } = this.toJSON();
    return publicData;
  }

  // Calculate distance from a point (Haversine formula)
  calculateDistance(lat: number, long: number): number {
    const R = 6371; // Earth's radius in km
    const dLat = this.toRad(lat - Number(this.location_lat));
    const dLon = this.toRad(long - Number(this.location_long));
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(Number(this.location_lat))) *
        Math.cos(this.toRad(lat)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRad(value: number): number {
    return (value * Math.PI) / 180;
  }
}
