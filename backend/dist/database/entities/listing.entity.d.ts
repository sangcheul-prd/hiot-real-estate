import { Tenant } from './tenant.entity';
export declare enum PropertyType {
    APARTMENT = "APARTMENT",
    OFFICETEL = "OFFICETEL",
    VILLA = "VILLA",
    ONE_ROOM = "ONE_ROOM",
    TWO_ROOM = "TWO_ROOM",
    HOUSE = "HOUSE",
    COMMERCIAL = "COMMERCIAL",
    OFFICE = "OFFICE",
    LAND = "LAND",
    FACTORY = "FACTORY"
}
export declare enum TransactionType {
    SALE = "SALE",
    JEONSE = "JEONSE",
    MONTHLY_RENT = "MONTHLY_RENT",
    SHORT_RENT = "SHORT_RENT"
}
export declare enum MediaType {
    IMAGE = "IMAGE",
    VIDEO = "VIDEO"
}
export declare class Listing {
    id: string;
    tenantId: string;
    title: string;
    description: string;
    propertyType: PropertyType;
    transactionType: TransactionType;
    salePrice: number;
    deposit: number;
    monthlyRent: number;
    maintenanceFee: number;
    areaSqm: number;
    areaPyeong: number;
    supplyAreaSqm: number;
    floor: number;
    totalFloors: number;
    address: string;
    addressDetail: string;
    latitude: number;
    longitude: number;
    mediaType: MediaType;
    mediaUrl: string;
    thumbnailUrl: string;
    additionalImages: string[];
    options: Record<string, boolean>;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
    tenant: Tenant;
    calculateAreaPyeong(): void;
}
