import { Repository } from 'typeorm';
import { Listing } from '../../database/entities/listing.entity';
import { ListingDisplayMap } from '../../database/entities/listing-display-map.entity';
import { CreateListingDto } from './dto/create-listing.dto';
import { UpdateListingDto } from './dto/update-listing.dto';
import { FilterListingDto } from './dto/filter-listing.dto';
import { WebsocketGateway } from '../websocket/websocket.gateway';
import { UploadService } from '../upload/upload.service';
export declare class ListingsService {
    private listingRepository;
    private displayMapRepository;
    private websocketGateway;
    private uploadService;
    constructor(listingRepository: Repository<Listing>, displayMapRepository: Repository<ListingDisplayMap>, websocketGateway: WebsocketGateway, uploadService: UploadService);
    create(tenantId: string, createListingDto: CreateListingDto): Promise<Listing>;
    findAll(tenantId: string, filterDto: FilterListingDto): Promise<{
        items: Listing[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
            hasNext: boolean;
            hasPrev: boolean;
        };
    }>;
    findOne(id: string, tenantId: string): Promise<Listing>;
    update(id: string, tenantId: string, updateListingDto: UpdateListingDto): Promise<Listing>;
    remove(id: string, tenantId: string): Promise<void>;
    toggleActive(id: string, tenantId: string, isActive: boolean): Promise<Listing>;
}
