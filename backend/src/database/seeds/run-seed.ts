import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import * as path from 'path';
import { seedDatabase } from './seed';
import { Tenant } from '../entities/tenant.entity';
import { User } from '../entities/user.entity';
import { Listing } from '../entities/listing.entity';
import { DisplaySetting } from '../entities/display-setting.entity';
import { ListingDisplayMap } from '../entities/listing-display-map.entity';

// 환경 변수 로드
const envFile = process.env.NODE_ENV === 'production' ? '.env.production' : '.env.development';
config({ path: path.join(__dirname, '../../', envFile) });

async function runSeed() {
  const dataSource = new DataSource({
    type: 'mysql',
    host: process.env.DATABASE_HOST || 'localhost',
    port: parseInt(process.env.DATABASE_PORT || '3306'),
    username: process.env.DATABASE_USERNAME || 'hiot_user',
    password: process.env.DATABASE_PASSWORD || 'hiot_password',
    database: process.env.DATABASE_NAME || 'hiot_realty',
    entities: [Tenant, User, Listing, DisplaySetting, ListingDisplayMap],
    synchronize: false, // 시드 실행 시에는 false
    logging: true,
    charset: 'utf8mb4',
    timezone: '+09:00',
  });

  try {
    await dataSource.initialize();
    console.log('📦 데이터베이스 연결 성공');

    await seedDatabase(dataSource);

    await dataSource.destroy();
    console.log('✅ 시드 실행 완료');
    process.exit(0);
  } catch (error) {
    console.error('❌ 시드 실행 실패:', error);
    process.exit(1);
  }
}

runSeed();


