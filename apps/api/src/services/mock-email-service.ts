/**
 * In-memory mock email provider for Phase 1 (no real SMTP).
 * Callers: checkout-service (order confirmation), admin emails route.
 */
import { randomUUID } from 'node:crypto';

export type MockEmailTemplate = 'order_confirmation';

export type MockEmailMessage = {
  id: string;
  to: string;
  subject: string;
  template: MockEmailTemplate;
  payload: Record<string, unknown>;
  createdAt: string;
};

const MAX_STORED = 100;

export class MockEmailService {
  private readonly sent: MockEmailMessage[] = [];

  sendOrderConfirmation(input: {
    to: string;
    orderNumber: string;
    accessToken: string;
    totalCents: number;
  }): MockEmailMessage {
    const message: MockEmailMessage = {
      id: randomUUID(),
      to: input.to,
      subject: `Pedido ${input.orderNumber} confirmado`,
      template: 'order_confirmation',
      payload: {
        orderNumber: input.orderNumber,
        accessToken: input.accessToken,
        totalCents: input.totalCents,
      },
      createdAt: new Date().toISOString(),
    };

    this.sent.unshift(message);
    if (this.sent.length > MAX_STORED) {
      this.sent.length = MAX_STORED;
    }

    console.info(
      `[mock-email] to=${message.to} subject="${message.subject}" order=${input.orderNumber}`,
    );

    return message;
  }

  listSent(limit = 50): MockEmailMessage[] {
    const n = Number.isFinite(limit) && limit > 0 ? Math.min(limit, MAX_STORED) : 50;
    return this.sent.slice(0, n);
  }

  clear(): void {
    this.sent.length = 0;
  }
}

export const mockEmailService = new MockEmailService();
