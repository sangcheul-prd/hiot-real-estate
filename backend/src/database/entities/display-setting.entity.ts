import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToOne, JoinColumn } from 'typeorm';
import { Tenant } from './tenant.entity';

export enum ThemeType {
  LIGHT = 'LIGHT',
  DARK = 'DARK',
  AUTO = 'AUTO',
}

@Entity('display_settings')
export class DisplaySetting {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'tenant_id', unique: true })
  tenantId: string;

  @Column({ name: 'grid_cols', type: 'int', default: 4 })
  gridCols: number;

  @Column({ name: 'grid_rows', type: 'int', default: 2 })
  gridRows: number;

  @Column({ name: 'fullscreen_mode', default: false })
  fullscreenMode: boolean;

  @Column({ type: 'enum', enum: ThemeType, default: ThemeType.LIGHT })
  theme: ThemeType;

  @Column({ name: 'primary_color', length: 7, default: '#3B82F6' })
  primaryColor: string;

  @Column({ name: 'background_color', length: 7, default: '#FFFFFF' })
  backgroundColor: string;

  @Column({ name: 'card_style', length: 20, default: 'MODERN' })
  cardStyle: string;

  @Column({ name: 'auto_rotate_interval', type: 'int', default: 30 })
  autoRotateInterval: number;


  @Column({ name: 'video_priority', default: true })
  videoPriority: boolean;

  @Column({ name: 'animation_enabled', default: true })
  animationEnabled: boolean;

  @Column({ name: 'show_price', default: true })
  showPrice: boolean;

  @Column({ name: 'show_area', default: true })
  showArea: boolean;

  @Column({ name: 'show_floor', default: true })
  showFloor: boolean;

  @Column({ name: 'show_address', default: true })
  showAddress: boolean;

  @Column({ name: 'show_options', default: true })
  showOptions: boolean;

  @Column({ name: 'header_text', length: 200, nullable: true })
  headerText: string;

  @Column({ name: 'contact_phone', length: 20, nullable: true })
  contactPhone: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToOne(() => Tenant, (tenant) => tenant.displaySetting, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;
}
