// MEMORY ADAPTER: test fixtures only. Data is lost on restart. This is NOT live saving
// and never touches the Google Sheet. A Sheet adapter must implement the same methods
// and needs the owner's approval before it is written or connected.
import { ORDERS } from "../../app/demo-data.js";

const startGot = (o) =>
  o.stage === "ready_pack" ? Object.fromEntries(o.items.map((i) => [i.sku, i.qty]))
  : o.stage === "picking" ? { [o.items[0].sku]: 1 } : {};
const freshState = (o) => ({
  base: ["ready_pack", "picking"].includes(o.stage) ? "card_received" : o.stage,
  embDone: false, embHanded: false, embReturned: false, got: startGot(o), short: {}, packed: false,
});

export function createMemoryAdapter({ users = [], orders = ORDERS } = {}) {
  const states = new Map(orders.map((o) => [o.id, freshState(o)]));
  const events = [];
  const userMap = new Map(users.map((u) => [u.employeeId, u]));
  return {
    kind: "memory-test-fixtures",
    persistent: false,
    async getUser(employeeId) { return userMap.get(employeeId) || null; },
    async listOrders() { return orders; },
    async getOrder(id) { return orders.find((o) => o.id === id) || null; },
    async getState(id) { return states.get(id) || null; },
    async saveState(id, state, event) {
      states.set(id, state);
      const e = { seq: events.length + 1, at: new Date().toISOString(), ...event };
      events.push(e);
      return e;
    },
    async listEvents() { return events.slice(); },
  };
}
