import { Tenant } from './tenant.entity';
export declare enum ThemeType {
    LIGHT = "LIGHT",
    DARK = "DARK",
    AUTO = "AUTO"
}
export declare class DisplaySetting {
    id: string;
    tenantId: string;
    gridCols: number;
    gridRows: number;
    fullscreenMode: boolean;
    theme: ThemeType;
    primaryColor: string;
    backgroundColor: string;
    cardStyle: string;
    autoRotateInterval: number;
    videoPriority: boolean;
    animationEnabled: boolean;
    showPrice: boolean;
    showArea: boolean;
    showFloor: boolean;
    showAddress: boolean;
    showOptions: boolean;
    headerText: string;
    contactPhone: string;
    createdAt: Date;
    updatedAt: Date;
    tenant: Tenant;
}
