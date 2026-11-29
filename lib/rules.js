// Shared workflow rules. Pure functions, used by the server and the demo screens.
// Provisional (not user rules): stock-room entry at CARD MADE; embroidery order and gating.

export const lineDone = (s, i) => (s.got[i.sku] || 0) >= i.qty;

export function stageOf(o, s) {
  if (s.packed) return "packed";
  const done = o.items.every((i) => lineDone(s, i));
  if (["card_received", "picking", "ready_pack"].includes(s.base)) {
    if (done) return "ready_pack";
    if (o.items.some((i) => (s.got[i.sku] || 0) > 0)) return "picking";
    return "card_received";
  }
  return s.base;
}

// Which role may do which action. Admin may do everything for now (provisional).
export const PERMISSIONS = {
  staff: ["cardMade", "undoCardMade", "embDone", "undoEmbDone"],
  stockroom: ["cardReceived", "embHanded", "embReturned", "flagShort"],
  picker: ["setGot", "flagShort"],
  packing: ["packed"],
  admin: ["cardMade", "undoCardMade", "embDone", "undoEmbDone", "cardReceived", "embHanded", "embReturned", "flagShort", "setGot", "packed"],
};
export const canDo = (role, action) => (PERMISSIONS[role] || []).includes(action);

// Applies one action to one order state. Returns { ok, state, warnings } or { ok:false, error }.
export function applyAction(order, state, action, args = {}) {
  const s = { ...state, got: { ...state.got }, short: { ...state.short } };
  const stage = stageOf(order, s);
  const fail = (error) => ({ ok: false, error });
  const warnings = [];
  switch (action) {
    case "cardMade":
      if (stage !== "card_pending") return fail("Card can only be marked made once, while the card is pending.");
      s.base = "card_made"; break;
    case "undoCardMade":
      if (stage !== "card_made") return fail("Undo is only possible while the order is on the way to the stock room.");
      s.base = "card_pending"; break;
    case "embDone":
      if (!order.emb) return fail("Not an embroidery order.");
      if (s.embDone) return fail("EMB DONE is already recorded.");
      s.embDone = true; break;
    case "undoEmbDone":
      if (!s.embDone) return fail("EMB DONE is not recorded.");
      s.embDone = false; break;
    case "cardReceived":
      if (stage !== "card_made") return fail("Card can be received only for an order that is on the way.");
      s.base = "card_received"; break;
    case "embHanded":
      if (!order.emb) return fail("Not an embroidery order.");
      if (s.embHanded) return fail("Already given for embroidery.");
      s.embHanded = true; break;
    case "embReturned":
      if (!s.embHanded) return fail("Cannot mark back before it was given out.");
      if (s.embReturned) return fail("Already marked back.");
      s.embReturned = true; break;
    case "flagShort": {
      const line = order.items.find((i) => i.sku === args.sku);
      if (!line) return fail("Unknown line.");
      if (!["card_received", "picking", "ready_pack"].includes(s.base) || s.packed) return fail("Order is not being picked.");
      if (args.on && (s.got[line.sku] || 0) >= line.qty) return fail("Line is fully picked, nothing is short.");
      s.short[line.sku] = !!args.on; break;
    }
    case "setGot": {
      const line = order.items.find((i) => i.sku === args.sku);
      if (!line) return fail("Unknown line.");
      if (!Number.isInteger(args.value) || args.value < 0 || args.value > line.qty) return fail("Count must be a whole number from 0 to the ordered quantity.");
      if (!["card_received", "picking", "ready_pack"].includes(s.base) || s.packed) return fail("Order is not being picked.");
      s.got[line.sku] = args.value;
      if (args.value >= line.qty) s.short[line.sku] = false;
      break;
    }
    case "packed":
      if (stageOf(order, s) !== "ready_pack") return fail("Packing is blocked until every piece is picked.");
      if (order.emb && !s.embReturned) warnings.push("Embroidery not marked back (not enforced, rule pending).");
      s.packed = true; break;
    default:
      return fail("Unknown action.");
  }
  return { ok: true, state: s, warnings };
}

// Which stages each role may read. Deny by default: an unknown role sees nothing.
export const CAN_SEE = {
  staff: ["card_pending", "card_made"],
  stockroom: ["card_pending", "card_made", "card_received", "picking", "ready_pack", "packed"],
  picker: ["card_received", "picking", "ready_pack"],
  packing: ["picking", "ready_pack", "packed"],
  admin: ["card_pending", "card_made", "card_received", "picking", "ready_pack", "packed"],
};
export const canSee = (role, stage) => (CAN_SEE[role] || []).includes(stage);
