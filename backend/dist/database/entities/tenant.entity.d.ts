import { User } from './user.entity';
import { Listing } from './listing.entity';
import { DisplaySetting } from './display-setting.entity';
export declare class Tenant {
    id: string;
    name: string;
    phone: string;
    businessName: string;
    businessRegistrationNumber: string;
    logoUrl: string;
    address: string;
    addressDetail: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
    users: User[];
    listings: Listing[];
    displaySetting: DisplaySetting;
}
