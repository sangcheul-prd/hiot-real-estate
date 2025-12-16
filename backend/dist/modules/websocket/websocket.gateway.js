"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebsocketGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const socket_io_1 = require("socket.io");
const common_1 = require("@nestjs/common");
let WebsocketGateway = class WebsocketGateway {
    constructor() {
        this.logger = new common_1.Logger('WebSocketGateway');
    }
    handleConnection(client) {
        this.logger.log(`Client connected: ${client.id}`);
    }
    handleDisconnect(client) {
        this.logger.log(`Client disconnected: ${client.id}`);
    }
    handleSubscribe(client, payload) {
        const { tenantId } = payload;
        client.join(`tenant:${tenantId}`);
        this.logger.log(`Client ${client.id} subscribed to tenant ${tenantId}`);
    }
    emitListingCreated(tenantId, listing) {
        this.server.to(`tenant:${tenantId}`).emit('listing:created', {
            event: 'listing:created',
            tenantId,
            data: listing,
        });
    }
    emitListingUpdated(tenantId, listing) {
        this.server.to(`tenant:${tenantId}`).emit('listing:updated', {
            event: 'listing:updated',
            tenantId,
            data: listing,
        });
    }
    emitListingDeleted(tenantId, listingId) {
        this.server.to(`tenant:${tenantId}`).emit('listing:deleted', {
            event: 'listing:deleted',
            tenantId,
            data: { listingId },
        });
    }
    emitDisplayUpdated(tenantId, settings) {
        this.server.to(`tenant:${tenantId}`).emit('display:updated', {
            event: 'display:updated',
            tenantId,
            data: settings,
        });
    }
};
exports.WebsocketGateway = WebsocketGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], WebsocketGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)('subscribe'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", void 0)
], WebsocketGateway.prototype, "handleSubscribe", null);
exports.WebsocketGateway = WebsocketGateway = __decorate([
    (0, websockets_1.WebSocketGateway)({ cors: { origin: '*' } })
], WebsocketGateway);
//# sourceMappingURL=websocket.gateway.js.map