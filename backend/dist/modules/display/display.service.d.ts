import { Repository } from 'typeorm';
import { DisplaySetting } from '../../database/entities/display-setting.entity';
import { ListingDisplayMap } from '../../database/entities/listing-display-map.entity';
import { Listing } from '../../database/entities/listing.entity';
import { WebsocketGateway } from '../websocket/websocket.gateway';
export declare class DisplayService {
    private displaySettingRepository;
    private displayMapRepository;
    private listingRepository;
    private websocketGateway;
    constructor(displaySettingRepository: Repository<DisplaySetting>, displayMapRepository: Repository<ListingDisplayMap>, listingRepository: Repository<Listing>, websocketGateway: WebsocketGateway);
    getSettings(tenantId: string): Promise<DisplaySetting>;
    updateSettings(tenantId: string, updateData: Partial<DisplaySetting>): Promise<DisplaySetting>;
    getDisplayListings(tenantId: string, includeHidden?: boolean): Promise<{
        displayOrder: number;
        isVisible: boolean;
        id: string;
        tenantId: string;
        title: string;
        description: string;
        propertyType: import("../../database/entities/listing.entity").PropertyType;
        transactionType: import("../../database/entities/listing.entity").TransactionType;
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
        mediaType: import("../../database/entities/listing.entity").MediaType;
        mediaUrl: string;
        thumbnailUrl: string;
        additionalImages: string[];
        options: Record<string, boolean>;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        tenant: import("../../database/entities/tenant.entity").Tenant;
    }[]>;
    reorderListings(tenantId: string, orders: Array<{
        listingId: string;
        displayOrder: number;
    }>): Promise<{
        message: string;
    }>;
    toggleVisibility(tenantId: string, listingId: string, isVisible: boolean): Promise<{
        listingId: string;
        isVisible: boolean;
    }>;
}
