import { OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
export declare class WebsocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
    server: Server;
    private logger;
    handleConnection(client: Socket): void;
    handleDisconnect(client: Socket): void;
    handleSubscribe(client: Socket, payload: {
        tenantId: string;
    }): void;
    emitListingCreated(tenantId: string, listing: any): void;
    emitListingUpdated(tenantId: string, listing: any): void;
    emitListingDeleted(tenantId: string, listingId: string): void;
    emitDisplayUpdated(tenantId: string, settings: any): void;
}
