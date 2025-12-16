import { Tenant } from './tenant.entity';
import { Listing } from './listing.entity';
export declare class ListingDisplayMap {
    id: string;
    tenantId: string;
    listingId: string;
    displayOrder: number;
    isVisible: boolean;
    pinned: boolean;
    createdAt: Date;
    updatedAt: Date;
    tenant: Tenant;
    listing: Listing;
}
