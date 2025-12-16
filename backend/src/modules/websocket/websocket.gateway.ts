import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';

@WebSocketGateway({ cors: { origin: '*' } })
export class WebsocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private logger = new Logger('WebSocketGateway');

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('subscribe')
  handleSubscribe(client: Socket, payload: { tenantId: string }) {
    const { tenantId } = payload;
    client.join(`tenant:${tenantId}`);
    this.logger.log(`Client ${client.id} subscribed to tenant ${tenantId}`);
  }

  emitListingCreated(tenantId: string, listing: any) {
    this.server.to(`tenant:${tenantId}`).emit('listing:created', {
      event: 'listing:created',
      tenantId,
      data: listing,
    });
  }

  emitListingUpdated(tenantId: string, listing: any) {
    this.server.to(`tenant:${tenantId}`).emit('listing:updated', {
      event: 'listing:updated',
      tenantId,
      data: listing,
    });
  }

  emitListingDeleted(tenantId: string, listingId: string) {
    this.server.to(`tenant:${tenantId}`).emit('listing:deleted', {
      event: 'listing:deleted',
      tenantId,
      data: { listingId },
    });
  }

  emitDisplayUpdated(tenantId: string, settings: any) {
    this.server.to(`tenant:${tenantId}`).emit('display:updated', {
      event: 'display:updated',
      tenantId,
      data: settings,
    });
  }
}
