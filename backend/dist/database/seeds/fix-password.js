"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const typeorm_1 = require("typeorm");
const bcrypt = __importStar(require("bcrypt"));
const dotenv = __importStar(require("dotenv"));
const path = __importStar(require("path"));
const user_entity_1 = require("../entities/user.entity");
const tenant_entity_1 = require("../entities/tenant.entity");
dotenv.config({ path: path.join(__dirname, '../../.env') });
async function fixPassword() {
    const dataSource = new typeorm_1.DataSource({
        type: 'mysql',
        host: process.env.DATABASE_HOST || 'localhost',
        port: parseInt(process.env.DATABASE_PORT || '3306'),
        username: process.env.DATABASE_USERNAME || 'hiot_user',
        password: process.env.DATABASE_PASSWORD || 'hiot_password',
        database: process.env.DATABASE_NAME || 'hiot_realty',
        entities: [user_entity_1.User, tenant_entity_1.Tenant],
        synchronize: false,
        charset: 'utf8mb4',
        timezone: '+09:00',
    });
    try {
        await dataSource.initialize();
        console.log('📦 데이터베이스 연결 성공');
        const userRepository = dataSource.getRepository(user_entity_1.User);
        const user = await userRepository.findOne({
            where: { email: 'admin@realty.com' },
        });
        if (!user) {
            console.error('❌ 사용자를 찾을 수 없습니다.');
            process.exit(1);
        }
        const newPasswordHash = await bcrypt.hash('password123', 10);
        user.passwordHash = newPasswordHash;
        await userRepository.save(user);
        console.log('✅ 비밀번호 해시 업데이트 완료');
        console.log('   이메일: admin@realty.com');
        console.log('   비밀번호: password123');
        console.log('   해시:', newPasswordHash);
        const isValid = await bcrypt.compare('password123', newPasswordHash);
        console.log('   검증 결과:', isValid ? '✅ 성공' : '❌ 실패');
        await dataSource.destroy();
        process.exit(0);
    }
    catch (error) {
        console.error('❌ 오류:', error);
        process.exit(1);
    }
}
fixPassword();
//# sourceMappingURL=fix-password.js.map