import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany, OneToOne } from 'typeorm';
import { User } from './user.entity';
import { Listing } from './listing.entity';
import { DisplaySetting } from './display-setting.entity';

@Entity('tenants')
export class Tenant {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100 })
  name: string;

  @Column({ length: 20, nullable: true })
  phone: string;

  @Column({ name: 'business_name', length: 200, nullable: true })
  businessName: string;

  @Column({ name: 'business_registration_number', length: 50, nullable: true })
  businessRegistrationNumber: string;

  @Column({ name: 'logo_url', length: 500, nullable: true })
  logoUrl: string;

  @Column({ length: 500, nullable: true })
  address: string;

  @Column({ name: 'address_detail', length: 200, nullable: true })
  addressDetail: string;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => User, (user) => user.tenant)
  users: User[];

  @OneToMany(() => Listing, (listing) => listing.tenant)
  listings: Listing[];

  @OneToOne(() => DisplaySetting, (setting) => setting.tenant)
  displaySetting: DisplaySetting;
}
