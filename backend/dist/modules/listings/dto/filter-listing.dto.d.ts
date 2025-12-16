import { PropertyType, TransactionType } from '../../../database/entities/listing.entity';
export declare class FilterListingDto {
    page?: number;
    limit?: number;
    propertyType?: PropertyType;
    transactionType?: TransactionType;
    isActive?: boolean;
    search?: string;
    minPrice?: number;
    maxPrice?: number;
    minArea?: number;
    maxArea?: number;
    sortBy?: string;
    sortOrder?: 'ASC' | 'DESC';
}
