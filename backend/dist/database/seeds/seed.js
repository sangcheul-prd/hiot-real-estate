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
exports.seedDatabase = seedDatabase;
const bcrypt = __importStar(require("bcrypt"));
const tenant_entity_1 = require("../entities/tenant.entity");
const user_entity_1 = require("../entities/user.entity");
const display_setting_entity_1 = require("../entities/display-setting.entity");
const listing_entity_1 = require("../entities/listing.entity");
const listing_display_map_entity_1 = require("../entities/listing-display-map.entity");
async function seedDatabase(dataSource) {
    const tenantRepository = dataSource.getRepository(tenant_entity_1.Tenant);
    const userRepository = dataSource.getRepository(user_entity_1.User);
    const displaySettingRepository = dataSource.getRepository(display_setting_entity_1.DisplaySetting);
    console.log('🌱 데이터베이스 시드 시작...');
    let tenant = await tenantRepository.findOne({
        where: { id: '550e8400-e29b-41d4-a716-446655440000' },
    });
    if (!tenant) {
        tenant = tenantRepository.create({
            id: '550e8400-e29b-41d4-a716-446655440000',
            name: '김부동산',
            phone: '02-1234-5678',
            businessName: '김부동산 강남점',
            isActive: true,
        });
        tenant = await tenantRepository.save(tenant);
        console.log('✅ Tenant 생성 완료');
    }
    else {
        console.log('ℹ️  Tenant 이미 존재');
    }
    let user = await userRepository.findOne({
        where: { email: 'admin@realty.com' },
    });
    if (!user) {
        const passwordHash = await bcrypt.hash('password123', 10);
        user = userRepository.create({
            id: '650e8400-e29b-41d4-a716-446655440000',
            tenantId: tenant.id,
            email: 'admin@realty.com',
            passwordHash,
            name: '관리자',
            role: user_entity_1.UserRole.TENANT_ADMIN,
            isActive: true,
        });
        user = await userRepository.save(user);
        console.log('✅ User 생성 완료');
        console.log('   이메일: admin@realty.com');
        console.log('   비밀번호: password123');
    }
    else {
        console.log('ℹ️  User 이미 존재');
    }
    let displaySetting = await displaySettingRepository.findOne({
        where: { tenantId: tenant.id },
    });
    if (!displaySetting) {
        displaySetting = displaySettingRepository.create({
            id: '750e8400-e29b-41d4-a716-446655440000',
            tenantId: tenant.id,
            gridCols: 4,
            gridRows: 2,
            fullscreenMode: false,
            theme: display_setting_entity_1.ThemeType.LIGHT,
            primaryColor: '#3B82F6',
            backgroundColor: '#FFFFFF',
            autoRotateInterval: 30,
            videoPriority: true,
        });
        displaySetting = await displaySettingRepository.save(displaySetting);
        console.log('✅ Display Settings 생성 완료');
    }
    else {
        console.log('ℹ️  Display Settings 이미 존재');
    }
    const listingRepository = dataSource.getRepository(listing_entity_1.Listing);
    const listingDisplayMapRepository = dataSource.getRepository(listing_display_map_entity_1.ListingDisplayMap);
    const existingListings = await listingRepository.count({
        where: { tenantId: tenant.id },
    });
    if (existingListings === 0) {
        const listingsData = [
            {
                title: '강남역 럭셔리 아파트',
                description: '강남역 도보 5분, 역세권 최고급 아파트입니다. 넓은 평면과 최신 인테리어로 완벽하게 리모델링되었습니다.',
                propertyType: listing_entity_1.PropertyType.APARTMENT,
                transactionType: listing_entity_1.TransactionType.SALE,
                salePrice: 1200000000,
                areaSqm: 84.5,
                floor: 15,
                totalFloors: 20,
                address: '서울특별시 강남구 강남대로 396',
                addressDetail: '101동 1501호',
                latitude: 37.4980,
                longitude: 127.0276,
                mediaType: listing_entity_1.MediaType.IMAGE,
                mediaUrl: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800',
                options: { parking: true, elevator: true, fullOption: true },
                isActive: true,
            },
            {
                title: '서초역 신축 오피스텔',
                description: '서초역 인근 신축 오피스텔, 풀옵션 완비, 주차 가능',
                propertyType: listing_entity_1.PropertyType.OFFICETEL,
                transactionType: listing_entity_1.TransactionType.MONTHLY_RENT,
                deposit: 10000000,
                monthlyRent: 600000,
                maintenanceFee: 100000,
                areaSqm: 33.0,
                floor: 8,
                totalFloors: 15,
                address: '서울특별시 서초구 서초대로 396',
                addressDetail: '805호',
                latitude: 37.4837,
                longitude: 127.0324,
                mediaType: listing_entity_1.MediaType.IMAGE,
                mediaUrl: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800',
                options: { parking: true, elevator: true, fullOption: true, pet: true },
                isActive: true,
            },
            {
                title: '잠실역 투룸 원룸',
                description: '잠실역 도보 3분, 투룸 원룸, 역세권 최고 입지',
                propertyType: listing_entity_1.PropertyType.TWO_ROOM,
                transactionType: listing_entity_1.TransactionType.JEONSE,
                deposit: 50000000,
                areaSqm: 28.5,
                floor: 5,
                totalFloors: 10,
                address: '서울특별시 송파구 올림픽로 300',
                addressDetail: '502호',
                latitude: 37.5133,
                longitude: 127.1028,
                mediaType: listing_entity_1.MediaType.IMAGE,
                mediaUrl: 'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800',
                options: { parking: false, elevator: true },
                isActive: true,
            },
            {
                title: '역삼역 고급 원룸',
                description: '역삼역 도보 2분, 고급 원룸, 풀옵션',
                propertyType: listing_entity_1.PropertyType.ONE_ROOM,
                transactionType: listing_entity_1.TransactionType.MONTHLY_RENT,
                deposit: 5000000,
                monthlyRent: 450000,
                maintenanceFee: 50000,
                areaSqm: 19.8,
                floor: 3,
                totalFloors: 7,
                address: '서울특별시 강남구 테헤란로 123',
                addressDetail: '301호',
                latitude: 37.5001,
                longitude: 127.0364,
                mediaType: listing_entity_1.MediaType.IMAGE,
                mediaUrl: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800',
                options: { parking: false, elevator: false, fullOption: true },
                isActive: true,
            },
            {
                title: '삼성역 아파트 매매',
                description: '삼성역 인근 아파트, 넓은 평면, 남향 채광 최고',
                propertyType: listing_entity_1.PropertyType.APARTMENT,
                transactionType: listing_entity_1.TransactionType.SALE,
                salePrice: 950000000,
                areaSqm: 72.3,
                floor: 12,
                totalFloors: 18,
                address: '서울특별시 강남구 테헤란로 456',
                addressDetail: '1205호',
                latitude: 37.5080,
                longitude: 127.0626,
                mediaType: listing_entity_1.MediaType.IMAGE,
                mediaUrl: 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800',
                options: { parking: true, elevator: true, fullOption: true },
                isActive: true,
            },
            {
                title: '선릉역 오피스텔 전세',
                description: '선릉역 도보 5분, 오피스텔 전세, 주차 가능',
                propertyType: listing_entity_1.PropertyType.OFFICETEL,
                transactionType: listing_entity_1.TransactionType.JEONSE,
                deposit: 80000000,
                areaSqm: 42.5,
                floor: 10,
                totalFloors: 20,
                address: '서울특별시 강남구 선릉로 567',
                addressDetail: '1001호',
                latitude: 37.5045,
                longitude: 127.0489,
                mediaType: listing_entity_1.MediaType.IMAGE,
                mediaUrl: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800',
                options: { parking: true, elevator: true, fullOption: true },
                isActive: true,
            },
            {
                title: '교대역 원룸 월세',
                description: '교대역 도보 3분, 깔끔한 원룸, 풀옵션',
                propertyType: listing_entity_1.PropertyType.ONE_ROOM,
                transactionType: listing_entity_1.TransactionType.MONTHLY_RENT,
                deposit: 3000000,
                monthlyRent: 400000,
                maintenanceFee: 40000,
                areaSqm: 18.5,
                floor: 2,
                totalFloors: 5,
                address: '서울특별시 서초구 서초대로 789',
                addressDetail: '201호',
                latitude: 37.4937,
                longitude: 127.0146,
                mediaType: listing_entity_1.MediaType.IMAGE,
                mediaUrl: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800',
                options: { parking: false, elevator: false, fullOption: true },
                isActive: true,
            },
            {
                title: '방이역 투룸 월세',
                description: '방이역 도보 7분, 투룸, 주차 가능',
                propertyType: listing_entity_1.PropertyType.TWO_ROOM,
                transactionType: listing_entity_1.TransactionType.MONTHLY_RENT,
                deposit: 10000000,
                monthlyRent: 550000,
                maintenanceFee: 80000,
                areaSqm: 35.2,
                floor: 4,
                totalFloors: 8,
                address: '서울특별시 송파구 올림픽로 789',
                addressDetail: '401호',
                latitude: 37.5087,
                longitude: 127.1258,
                mediaType: listing_entity_1.MediaType.IMAGE,
                mediaUrl: 'https://images.unsplash.com/photo-1554995207-c18c203602cb?w=800',
                options: { parking: true, elevator: true, fullOption: false },
                isActive: true,
            },
            {
                title: '개포동 아파트 매매',
                description: '개포동 조용한 주거지역, 넓은 평면, 남향',
                propertyType: listing_entity_1.PropertyType.APARTMENT,
                transactionType: listing_entity_1.TransactionType.SALE,
                salePrice: 1100000000,
                areaSqm: 79.8,
                floor: 8,
                totalFloors: 15,
                address: '서울특별시 강남구 개포로 123',
                addressDetail: '802호',
                latitude: 37.4789,
                longitude: 127.0592,
                mediaType: listing_entity_1.MediaType.IMAGE,
                mediaUrl: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800',
                options: { parking: true, elevator: true, fullOption: true },
                isActive: true,
            },
            {
                title: '대치동 오피스텔 전세',
                description: '대치동 오피스텔, 역세권, 풀옵션',
                propertyType: listing_entity_1.PropertyType.OFFICETEL,
                transactionType: listing_entity_1.TransactionType.JEONSE,
                deposit: 70000000,
                areaSqm: 38.5,
                floor: 6,
                totalFloors: 12,
                address: '서울특별시 강남구 대치동 456',
                addressDetail: '601호',
                latitude: 37.4947,
                longitude: 127.0636,
                mediaType: listing_entity_1.MediaType.IMAGE,
                mediaUrl: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800',
                options: { parking: true, elevator: true, fullOption: true, pet: true },
                isActive: true,
            },
            {
                title: '역삼역 원룸 월세',
                description: '역삼역 도보 1분, 역세권 원룸, 풀옵션',
                propertyType: listing_entity_1.PropertyType.ONE_ROOM,
                transactionType: listing_entity_1.TransactionType.MONTHLY_RENT,
                deposit: 4000000,
                monthlyRent: 500000,
                maintenanceFee: 60000,
                areaSqm: 20.5,
                floor: 4,
                totalFloors: 8,
                address: '서울특별시 강남구 역삼로 234',
                addressDetail: '401호',
                latitude: 37.5001,
                longitude: 127.0364,
                mediaType: listing_entity_1.MediaType.IMAGE,
                mediaUrl: 'https://images.unsplash.com/photo-1600607687644-c7171b42498b?w=800',
                options: { parking: false, elevator: true, fullOption: true },
                isActive: true,
            },
            {
                title: '잠실역 아파트 매매',
                description: '잠실역 도보 5분, 아파트 매매, 넓은 평면',
                propertyType: listing_entity_1.PropertyType.APARTMENT,
                transactionType: listing_entity_1.TransactionType.SALE,
                salePrice: 1050000000,
                areaSqm: 76.2,
                floor: 14,
                totalFloors: 25,
                address: '서울특별시 송파구 올림픽로 567',
                addressDetail: '1403호',
                latitude: 37.5133,
                longitude: 127.1028,
                mediaType: listing_entity_1.MediaType.IMAGE,
                mediaUrl: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800',
                options: { parking: true, elevator: true, fullOption: true },
                isActive: true,
            },
            {
                title: '서초역 원룸 전세',
                description: '서초역 도보 4분, 원룸 전세, 깔끔한 인테리어',
                propertyType: listing_entity_1.PropertyType.ONE_ROOM,
                transactionType: listing_entity_1.TransactionType.JEONSE,
                deposit: 40000000,
                areaSqm: 22.3,
                floor: 3,
                totalFloors: 6,
                address: '서울특별시 서초구 서초대로 345',
                addressDetail: '301호',
                latitude: 37.4837,
                longitude: 127.0324,
                mediaType: listing_entity_1.MediaType.IMAGE,
                mediaUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800',
                options: { parking: false, elevator: false, fullOption: true },
                isActive: true,
            },
            {
                title: '강남역 오피스텔 월세',
                description: '강남역 도보 3분, 오피스텔 월세, 풀옵션',
                propertyType: listing_entity_1.PropertyType.OFFICETEL,
                transactionType: listing_entity_1.TransactionType.MONTHLY_RENT,
                deposit: 8000000,
                monthlyRent: 650000,
                maintenanceFee: 120000,
                areaSqm: 40.5,
                floor: 7,
                totalFloors: 15,
                address: '서울특별시 강남구 강남대로 234',
                addressDetail: '701호',
                latitude: 37.4980,
                longitude: 127.0276,
                mediaType: listing_entity_1.MediaType.IMAGE,
                mediaUrl: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=800',
                options: { parking: true, elevator: true, fullOption: true },
                isActive: true,
            },
            {
                title: '선릉역 투룸 전세',
                description: '선릉역 도보 6분, 투룸 전세, 주차 가능',
                propertyType: listing_entity_1.PropertyType.TWO_ROOM,
                transactionType: listing_entity_1.TransactionType.JEONSE,
                deposit: 60000000,
                areaSqm: 32.8,
                floor: 5,
                totalFloors: 10,
                address: '서울특별시 강남구 선릉로 123',
                addressDetail: '501호',
                latitude: 37.5045,
                longitude: 127.0489,
                mediaType: listing_entity_1.MediaType.IMAGE,
                mediaUrl: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800',
                options: { parking: true, elevator: true, fullOption: false },
                isActive: true,
            },
            {
                title: '교대역 아파트 매매',
                description: '교대역 도보 8분, 아파트 매매, 조용한 주거지',
                propertyType: listing_entity_1.PropertyType.APARTMENT,
                transactionType: listing_entity_1.TransactionType.SALE,
                salePrice: 980000000,
                areaSqm: 70.5,
                floor: 10,
                totalFloors: 20,
                address: '서울특별시 서초구 서초대로 567',
                addressDetail: '1002호',
                latitude: 37.4937,
                longitude: 127.0146,
                mediaType: listing_entity_1.MediaType.IMAGE,
                mediaUrl: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=800',
                options: { parking: true, elevator: true, fullOption: true },
                isActive: true,
            },
            {
                title: '방이역 원룸 월세',
                description: '방이역 도보 5분, 원룸 월세, 풀옵션',
                propertyType: listing_entity_1.PropertyType.ONE_ROOM,
                transactionType: listing_entity_1.TransactionType.MONTHLY_RENT,
                deposit: 3500000,
                monthlyRent: 420000,
                maintenanceFee: 45000,
                areaSqm: 19.2,
                floor: 2,
                totalFloors: 5,
                address: '서울특별시 송파구 올림픽로 234',
                addressDetail: '201호',
                latitude: 37.5087,
                longitude: 127.1258,
                mediaType: listing_entity_1.MediaType.IMAGE,
                mediaUrl: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=800',
                options: { parking: false, elevator: false, fullOption: true },
                isActive: true,
            },
            {
                title: '개포동 오피스텔 전세',
                description: '개포동 오피스텔, 조용한 주거지, 풀옵션',
                propertyType: listing_entity_1.PropertyType.OFFICETEL,
                transactionType: listing_entity_1.TransactionType.JEONSE,
                deposit: 75000000,
                areaSqm: 41.2,
                floor: 9,
                totalFloors: 18,
                address: '서울특별시 강남구 개포로 456',
                addressDetail: '901호',
                latitude: 37.4789,
                longitude: 127.0592,
                mediaType: listing_entity_1.MediaType.IMAGE,
                mediaUrl: 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=800',
                options: { parking: true, elevator: true, fullOption: true },
                isActive: true,
            },
            {
                title: '대치동 투룸 월세',
                description: '대치동 투룸, 역세권, 주차 가능',
                propertyType: listing_entity_1.PropertyType.TWO_ROOM,
                transactionType: listing_entity_1.TransactionType.MONTHLY_RENT,
                deposit: 12000000,
                monthlyRent: 600000,
                maintenanceFee: 90000,
                areaSqm: 36.8,
                floor: 6,
                totalFloors: 12,
                address: '서울특별시 강남구 대치동 789',
                addressDetail: '601호',
                latitude: 37.4947,
                longitude: 127.0636,
                mediaType: listing_entity_1.MediaType.IMAGE,
                mediaUrl: 'https://images.unsplash.com/photo-1600607687644-c7171b42498b?w=800',
                options: { parking: true, elevator: true, fullOption: true },
                isActive: true,
            },
            {
                title: '삼성역 원룸 전세',
                description: '삼성역 도보 4분, 원룸 전세, 풀옵션',
                propertyType: listing_entity_1.PropertyType.ONE_ROOM,
                transactionType: listing_entity_1.TransactionType.JEONSE,
                deposit: 45000000,
                areaSqm: 21.5,
                floor: 4,
                totalFloors: 9,
                address: '서울특별시 강남구 테헤란로 789',
                addressDetail: '401호',
                latitude: 37.5080,
                longitude: 127.0626,
                mediaType: listing_entity_1.MediaType.IMAGE,
                mediaUrl: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=800',
                options: { parking: false, elevator: true, fullOption: true },
                isActive: true,
            },
            {
                title: '잠실역 오피스텔 매매',
                description: '잠실역 도보 6분, 오피스텔 매매, 투자용',
                propertyType: listing_entity_1.PropertyType.OFFICETEL,
                transactionType: listing_entity_1.TransactionType.SALE,
                salePrice: 350000000,
                areaSqm: 45.2,
                floor: 11,
                totalFloors: 20,
                address: '서울특별시 송파구 올림픽로 456',
                addressDetail: '1102호',
                latitude: 37.5133,
                longitude: 127.1028,
                mediaType: listing_entity_1.MediaType.IMAGE,
                mediaUrl: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800',
                options: { parking: true, elevator: true, fullOption: true },
                isActive: true,
            },
        ];
        const createdListings = [];
        for (let i = 0; i < listingsData.length; i++) {
            const listingData = listingsData[i];
            const listing = listingRepository.create({
                tenantId: tenant.id,
                ...listingData,
            });
            const savedListing = await listingRepository.save(listing);
            createdListings.push(savedListing);
            const displayMap = listingDisplayMapRepository.create({
                tenantId: tenant.id,
                listingId: savedListing.id,
                displayOrder: i,
            });
            await listingDisplayMapRepository.save(displayMap);
        }
        console.log(`✅ ${createdListings.length}개의 정보 생성 완료`);
    }
    else {
        console.log(`ℹ️  정보 ${existingListings}개 이미 존재`);
    }
    console.log('🎉 데이터베이스 시드 완료!');
}
//# sourceMappingURL=seed.js.map