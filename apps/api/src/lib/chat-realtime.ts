import type { Server } from 'socket.io';
import type { ChatMessageDto } from '../modules/chat/service';

let chatServer: Server | null = null;

export function setChatServer(server: Server | null): void {
  chatServer = server;
}

export function conversationRoom(conversationId: string): string {
  return `conversation:${conversationId}`;
}

export function emitChatMessage(message: ChatMessageDto): void {
  if (!chatServer) return;
  chatServer.to(conversationRoom(message.conversationId)).emit('message:new', message);
  chatServer.to('admin:inbox').emit('conversation:updated', {
    conversationId: message.conversationId,
    message,
  });
}

export function emitConversationRead(
  conversationId: string,
  reader: 'customer' | 'admin',
): void {
  if (!chatServer) return;
  chatServer.to(conversationRoom(conversationId)).emit('message:read', {
    conversationId,
    reader,
  });
}

export function emitConversationUpdated(
  conversationId: string,
  payload: Record<string, unknown> = {},
): void {
  if (!chatServer) return;
  chatServer.to('admin:inbox').emit('conversation:updated', {
    conversationId,
    ...payload,
  });
}


export function emitCatalogUpdated(productId?: string): void {
  if (!chatServer) return;
  const payload = { productId: productId ?? null, at: new Date().toISOString() };
  chatServer.to('catalog').emit('catalog:updated', payload);
  chatServer.to('admin:inbox').emit('catalog:updated', payload);
}

export function emitOrderCreated(orderId: string, orderNumber: string, total: number): void {
  if (!chatServer) return;
  chatServer.to('admin:inbox').emit('order:created', {
    orderId,
    orderNumber,
    total,
    at: new Date().toISOString(),
  });
}

export function emitOrderUpdated(
  orderId: string,
  payload: { status?: string; paymentStatus?: string; at?: string },
): void {
  if (!chatServer) return;
  const event = {
    ...payload,
    orderId,
    at: payload.at ?? new Date().toISOString(),
  };
  chatServer.to(`order:${orderId}`).emit('order:updated', event);
  chatServer.to('admin:inbox').emit('order:updated', event);
}


export function emitAnnouncementCreated(announcementId: string): void {
  if (!chatServer) return;
  const payload = { announcementId, at: new Date().toISOString() };
  chatServer.to('catalog').emit('announcement:created', payload);
  chatServer.to('admin:inbox').emit('announcement:created', payload);
}
