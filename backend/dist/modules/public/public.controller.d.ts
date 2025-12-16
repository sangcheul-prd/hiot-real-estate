import { PublicService } from './public.service';
export declare class PublicController {
    private readonly publicService;
    constructor(publicService: PublicService);
    getDisplayData(tenantId: string): Promise<{
        tenant: {
            id: string;
            businessName: string;
            logoUrl: string;
            phone: string;
        };
        settings: import("../../database/entities/display-setting.entity").DisplaySetting;
        listings: {
            displayOrder: number;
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
        }[];
        adminContent: any;
    }>;
    getListingDetail(id: string): Promise<{
        tenant: {
            id: any;
            businessName: any;
            logoUrl: any;
            phone: any;
        };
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
    }>;
    getActiveTenants(): Promise<{
        id: string;
        name: string;
        phone: string;
    }[]>;
}
