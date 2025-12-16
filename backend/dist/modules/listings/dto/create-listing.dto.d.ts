import { PropertyType, TransactionType, MediaType } from '../../../database/entities/listing.entity';
export declare class CreateListingDto {
    title: string;
    description?: string;
    propertyType: PropertyType;
    transactionType: TransactionType;
    salePrice?: number;
    deposit?: number;
    monthlyRent?: number;
    maintenanceFee?: number;
    areaSqm: number;
    supplyAreaSqm?: number;
    floor: number;
    totalFloors?: number;
    address: string;
    addressDetail?: string;
    latitude?: number;
    longitude?: number;
    mediaType?: MediaType;
    mediaUrl?: string;
    thumbnailUrl?: string;
    additionalImages?: string[];
    options?: Record<string, boolean>;
    isActive?: boolean;
}
