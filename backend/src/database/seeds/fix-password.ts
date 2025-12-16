import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import * as dotenv from 'dotenv';
import * as path from 'path';
import { User } from '../entities/user.entity';
import { Tenant } from '../entities/tenant.entity';

// 환경 변수 로드
dotenv.config({ path: path.join(__dirname, '../../.env') });

async function fixPassword() {
  const dataSource = new DataSource({
    type: 'mysql',
    host: process.env.DATABASE_HOST || 'localhost',
    port: parseInt(process.env.DATABASE_PORT || '3306'),
    username: process.env.DATABASE_USERNAME || 'hiot_user',
    password: process.env.DATABASE_PASSWORD || 'hiot_password',
    database: process.env.DATABASE_NAME || 'hiot_realty',
    entities: [User, Tenant],
    synchronize: false,
    charset: 'utf8mb4',
    timezone: '+09:00',
  });

  try {
    await dataSource.initialize();
    console.log('📦 데이터베이스 연결 성공');

    const userRepository = dataSource.getRepository(User);
    const user = await userRepository.findOne({
      where: { email: 'admin@realty.com' },
    });

    if (!user) {
      console.error('❌ 사용자를 찾을 수 없습니다.');
      process.exit(1);
    }

    // 비밀번호: password123
    const newPasswordHash = await bcrypt.hash('password123', 10);
    user.passwordHash = newPasswordHash;
    await userRepository.save(user);

    console.log('✅ 비밀번호 해시 업데이트 완료');
    console.log('   이메일: admin@realty.com');
    console.log('   비밀번호: password123');
    console.log('   해시:', newPasswordHash);

    // 검증
    const isValid = await bcrypt.compare('password123', newPasswordHash);
    console.log('   검증 결과:', isValid ? '✅ 성공' : '❌ 실패');

    await dataSource.destroy();
    process.exit(0);
  } catch (error) {
    console.error('❌ 오류:', error);
    process.exit(1);
  }
}

fixPassword();

