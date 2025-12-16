import { DisplayService } from './display.service';
import { User } from '../../database/entities/user.entity';
export declare class DisplayController {
    private readonly displayService;
    constructor(displayService: DisplayService);
    getSettings(user: User): Promise<import("../../database/entities/display-setting.entity").DisplaySetting>;
    updateSettings(user: User, updateData: any): Promise<import("../../database/entities/display-setting.entity").DisplaySetting>;
    getDisplayListings(user: User): Promise<{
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
    reorderListings(user: User, orders: any[]): Promise<{
        message: string;
    }>;
    toggleVisibility(listingId: string, user: User, isVisible: boolean): Promise<{
        listingId: string;
        isVisible: boolean;
    }>;
}
