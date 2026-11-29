import Shell from "../components/Shell";

const ROLES = [
  ["/stockroom", "Stock room", "Orders arriving after CARD MADE, cards received, pieces removed, shortages."],
  ["/picker", "Picker", "Full order with item-by-item picking and shortage flag."],
  ["/packing", "Packing", "Only orders whose picks are complete."],
  ["/orders", "Orders", "Find orders by number, date, AWB, customer, state or city (demo data)."],
  ["/admin", "Admin", "Shopify connection setup and order filters."],
];

export default function Home() {
  return (
    <Shell title="Home" active="/home">
      <p className="muted">After sign-in each person lands on the screen for their role. All roles are shown here for design review.</p>
      <div className="tiles">
        {ROLES.map(([h, t, d]) => (
          <a key={h} href={h} className="tile"><b>{t}</b><span>{d}</span></a>
        ))}
      </div>
    </Shell>
  );
}
