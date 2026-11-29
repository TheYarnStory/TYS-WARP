// Fictional demo orders. No real customer data in this repository.
export const ORDERS = [
  { id: "#D-1001", customer: "Demo Customer A", city: "Demo City 1", state: "Demo State X", date: "2026-11-27", awb: "", stage: "card_pending", emb: false,
    giftNote: "Gift: wrap in tissue, note card says 'Happy birthday, Demo'.",
    items: [{ sku: "DEMO-STL-01", name: "Merino Stole, Terracotta", qty: 1 }, { sku: "DEMO-MUF-02", name: "Linen Muffler, Sky", qty: 2 }] },
  { id: "#D-1002", customer: "Demo Customer B", city: "Demo City 2", state: "Demo State Y", date: "2026-11-27", awb: "", stage: "card_made", emb: true,
    giftNote: "",
    items: [{ sku: "DEMO-PSQ-03", name: "Pocket Square, Paisley", qty: 1, note: "Embroider initials 'D.B.' in navy thread, bottom right corner." }] },
  { id: "#D-1003", customer: "Demo Customer C", city: "Demo City 1", state: "Demo State X", date: "2026-11-28", awb: "", stage: "card_received", emb: false,
    giftNote: "",
    items: [{ sku: "DEMO-STL-04", name: "Wool Stole, Charcoal", qty: 1 }, { sku: "DEMO-CUF-05", name: "Cufflinks, Silver", qty: 1 }, { sku: "DEMO-MUF-06", name: "Muffler, Olive", qty: 1 }] },
  { id: "#D-1004", customer: "Demo Customer D", city: "Demo City 3", state: "Demo State Z", date: "2026-11-28", awb: "", stage: "picking", emb: false,
    giftNote: "",
    items: [{ sku: "DEMO-STL-07", name: "Stole, Ivory", qty: 2 }] },
  { id: "#D-1005", customer: "Demo Customer E", city: "Demo City 2", state: "Demo State Y", date: "2026-11-28", awb: "DEMO-AWB-0005", stage: "ready_pack", emb: false,
    giftNote: "Gift: no price slip in the box.",
    items: [{ sku: "DEMO-MUF-08", name: "Muffler, Navy", qty: 1 }] },
];
export const STAGES = {
  card_pending: { label: "Card pending", color: "red" },
  card_made: { label: "On the way to stock room", color: "orange" },
  card_received: { label: "Card received", color: "orange" },
  picking: { label: "Picking", color: "orange" },
  ready_pack: { label: "Ready to pack", color: "green" },
};
