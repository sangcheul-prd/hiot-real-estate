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
const dotenv_1 = require("dotenv");
const path = __importStar(require("path"));
const seed_1 = require("./seed");
const tenant_entity_1 = require("../entities/tenant.entity");
const user_entity_1 = require("../entities/user.entity");
const listing_entity_1 = require("../entities/listing.entity");
const display_setting_entity_1 = require("../entities/display-setting.entity");
const listing_display_map_entity_1 = require("../entities/listing-display-map.entity");
const envFile = process.env.NODE_ENV === 'production' ? '.env.production' : '.env.development';
(0, dotenv_1.config)({ path: path.join(__dirname, '../../', envFile) });
async function runSeed() {
    const dataSource = new typeorm_1.DataSource({
        type: 'mysql',
        host: process.env.DATABASE_HOST || 'localhost',
        port: parseInt(process.env.DATABASE_PORT || '3306'),
        username: process.env.DATABASE_USERNAME || 'hiot_user',
        password: process.env.DATABASE_PASSWORD || 'hiot_password',
        database: process.env.DATABASE_NAME || 'hiot_realty',
        entities: [tenant_entity_1.Tenant, user_entity_1.User, listing_entity_1.Listing, display_setting_entity_1.DisplaySetting, listing_display_map_entity_1.ListingDisplayMap],
        synchronize: false,
        logging: true,
        charset: 'utf8mb4',
        timezone: '+09:00',
    });
    try {
        await dataSource.initialize();
        console.log('📦 데이터베이스 연결 성공');
        await (0, seed_1.seedDatabase)(dataSource);
        await dataSource.destroy();
        console.log('✅ 시드 실행 완료');
        process.exit(0);
    }
    catch (error) {
        console.error('❌ 시드 실행 실패:', error);
        process.exit(1);
    }
}
runSeed();
//# sourceMappingURL=run-seed.js.map