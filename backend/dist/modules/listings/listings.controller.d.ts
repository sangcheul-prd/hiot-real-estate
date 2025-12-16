import { Request } from 'express';
import { ListingsService } from './listings.service';
import { CreateListingDto } from './dto/create-listing.dto';
import { UpdateListingDto } from './dto/update-listing.dto';
import { FilterListingDto } from './dto/filter-listing.dto';
import { User } from '../../database/entities/user.entity';
export declare class ListingsController {
    private readonly listingsService;
    constructor(listingsService: ListingsService);
    create(user: User, createListingDto: CreateListingDto): Promise<import("../../database/entities/listing.entity").Listing>;
    findAll(user: User, filterDto: FilterListingDto, req: Request): Promise<{
        items: import("../../database/entities/listing.entity").Listing[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
            hasNext: boolean;
            hasPrev: boolean;
        };
    }>;
    findOne(id: string, user: User): Promise<import("../../database/entities/listing.entity").Listing>;
    update(id: string, user: User, updateListingDto: UpdateListingDto): Promise<import("../../database/entities/listing.entity").Listing>;
    remove(id: string, user: User): Promise<void>;
    toggleActive(id: string, user: User, isActive: boolean): Promise<import("../../database/entities/listing.entity").Listing>;
}
