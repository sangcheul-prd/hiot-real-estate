export declare const serverConfig: {
    nodeEnv: string;
    port: number;
    host: string;
    apiPrefix: string;
};
export declare const databaseConfig: {
    host: string;
    port: number;
    username: string;
    password: string;
    name: string;
};
export declare const jwtConfig: {
    secret: string;
    expiresIn: string;
    refreshSecret: string;
    refreshExpiresIn: string;
};
export declare const corsConfig: {
    origins: string[];
};
export declare const logConfig: {
    level: string;
};
export declare const swaggerConfig: {
    enabled: boolean;
};
export declare function validateEnv(): void;
