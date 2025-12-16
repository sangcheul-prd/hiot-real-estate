import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, BeforeInsert, BeforeUpdate } from 'typeorm';
import { Tenant } from './tenant.entity';

export enum PropertyType {
  APARTMENT = 'APARTMENT',
  OFFICETEL = 'OFFICETEL',
  VILLA = 'VILLA',
  ONE_ROOM = 'ONE_ROOM',
  TWO_ROOM = 'TWO_ROOM',
  HOUSE = 'HOUSE',
  COMMERCIAL = 'COMMERCIAL',
  OFFICE = 'OFFICE',
  LAND = 'LAND',
  FACTORY = 'FACTORY',
}

export enum TransactionType {
  SALE = 'SALE',
  JEONSE = 'JEONSE',
  MONTHLY_RENT = 'MONTHLY_RENT',
  SHORT_RENT = 'SHORT_RENT',
}

export enum MediaType {
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO',
}

@Entity('listings')
export class Listing {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'tenant_id' })
  tenantId: string;

  @Column({ length: 200 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ name: 'property_type', type: 'enum', enum: PropertyType })
  propertyType: PropertyType;

  @Column({ name: 'transaction_type', type: 'enum', enum: TransactionType })
  transactionType: TransactionType;

  @Column({ name: 'sale_price', type: 'bigint', nullable: true })
  salePrice: number;

  @Column({ type: 'bigint', nullable: true })
  deposit: number;

  @Column({ name: 'monthly_rent', type: 'int', nullable: true })
  monthlyRent: number;

  @Column({ name: 'maintenance_fee', type: 'int', nullable: true })
  maintenanceFee: number;

  @Column({ name: 'area_sqm', type: 'decimal', precision: 10, scale: 2 })
  areaSqm: number;

  @Column({ name: 'area_pyeong', type: 'decimal', precision: 10, scale: 2, nullable: true })
  areaPyeong: number;

  @Column({ name: 'supply_area_sqm', type: 'decimal', precision: 10, scale: 2, nullable: true })
  supplyAreaSqm: number;

  @Column({ type: 'int' })
  floor: number;

  @Column({ name: 'total_floors', type: 'int', nullable: true })
  totalFloors: number;

  @Column({ length: 500 })
  address: string;

  @Column({ name: 'address_detail', length: 200, nullable: true })
  addressDetail: string;

  @Column({ type: 'decimal', precision: 10, scale: 8, nullable: true })
  latitude: number;

  @Column({ type: 'decimal', precision: 11, scale: 8, nullable: true })
  longitude: number;

  @Column({ name: 'media_type', type: 'enum', enum: MediaType, default: MediaType.IMAGE })
  mediaType: MediaType;

  @Column({ name: 'media_url', length: 500, nullable: true })
  mediaUrl: string;

  @Column({ name: 'thumbnail_url', length: 500, nullable: true })
  thumbnailUrl: string;

  @Column({ name: 'additional_images', type: 'json', nullable: true })
  additionalImages: string[];

  @Column({ type: 'json', nullable: true })
  options: Record<string, boolean>;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => Tenant, (tenant) => tenant.listings, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;

  @BeforeInsert()
  @BeforeUpdate()
  calculateAreaPyeong() {
    if (this.areaSqm) {
      this.areaPyeong = Number((this.areaSqm / 3.3058).toFixed(2));
    }
  }
}
