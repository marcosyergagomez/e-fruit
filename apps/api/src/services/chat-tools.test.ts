/**
 * Golden authz checks for El Frutero tools (no Gemini / no DB).
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isToolAllowedForActor } from './chat-tools.js';
import type { ChatActor } from './chat-actor.js';

const guest: ChatActor = { role: 'GUEST', userId: null, email: null };
const customer: ChatActor = {
  role: 'CUSTOMER',
  userId: 'user_customer',
  email: 'customer@demo.local',
};
const admin: ChatActor = { role: 'ADMIN', userId: 'user_admin', email: 'admin@demo.local' };

describe('chat tool authz', () => {
  it('guest may use catalog + delivery tools only', () => {
    assert.equal(isToolAllowedForActor('search_products', guest), true);
    assert.equal(isToolAllowedForActor('get_product', guest), true);
    assert.equal(isToolAllowedForActor('get_delivery_info', guest), true);
    assert.equal(isToolAllowedForActor('list_my_orders', guest), false);
    assert.equal(isToolAllowedForActor('get_my_order', guest), false);
    assert.equal(isToolAllowedForActor('admin_list_orders', guest), false);
    assert.equal(isToolAllowedForActor('admin_get_order', guest), false);
  });

  it('customer may use own-order tools but not admin tools', () => {
    assert.equal(isToolAllowedForActor('list_my_orders', customer), true);
    assert.equal(isToolAllowedForActor('get_my_order', customer), true);
    assert.equal(isToolAllowedForActor('admin_list_orders', customer), false);
    assert.equal(isToolAllowedForActor('admin_get_order', customer), false);
  });

  it('admin may use admin order tools', () => {
    assert.equal(isToolAllowedForActor('admin_list_orders', admin), true);
    assert.equal(isToolAllowedForActor('admin_get_order', admin), true);
    assert.equal(isToolAllowedForActor('search_products', admin), true);
  });
});
