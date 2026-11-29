"use client";
import Shell from "../components/Shell";
import { ORDERS, STAGES } from "../demo-data";
import { useDemo, stageOf } from "../demo-store";

const COLS = [["card_made", "On the way"], ["card_received", "Card received"], ["picking", "Picking"], ["ready_pack", "Ready to pack"], ["packed", "Packed"]];
const pcs = (o) => o.items.reduce((a, i) => a + i.qty, 0);

export default function Stock() {
  const d = useDemo();
  return (
    <Shell title="Stock room" active="/stockroom">
      <p className="muted">Provisional: orders are shown here from CARD MADE. Whether new orders should appear earlier as "card pending" is still to be decided. Embroidery orders have separate records for given out and back, kept apart from the staff EMB DONE tap. Tap an order number for its life cycle.</p>
      <div className="kds five">
        {COLS.map(([k, l]) => {
          const here = ORDERS.filter((o) => stageOf(o, d.s[o.id]) === k);
          return (
            <section key={k}>
              <h3>{l} <span className="count">{here.length}</span></h3>
              {here.map((o) => {
                const st = d.s[o.id];
                const color = k === "packed" ? "green" : STAGES[k].color;
                return (
                  <article key={o.id} className={"kcard " + color}>
                    <a className="olink" href={"/lifecycle#" + encodeURIComponent(o.id)}><b>{o.id}</b></a>
                    <span>{pcs(o)} {pcs(o) === 1 ? "piece" : "pieces"}</span>
                    {o.emb && <em className="badge">{"Embroidery: " + (st.embReturned ? "back in stock room" : st.embHanded ? "given out" : "not yet given")}</em>}
                    {o.emb && st.embDone && <em className="badge">EMB DONE tapped by staff</em>}
                    {o.items.some((i) => st.short[i.sku]) && <em className="badge bad">Shortage open</em>}
                    {o.emb && !st.embHanded && <button type="button" className="alt" onClick={() => d.embHanded(o.id)}>Mark given for embroidery</button>}
                    {o.emb && st.embHanded && !st.embReturned && <button type="button" className="alt" onClick={() => d.embReturned(o.id)}>Mark back from embroidery</button>}
                    {k === "card_made" && <button type="button" className="alt" onClick={() => d.cardReceived(o.id)}>Mark card received</button>}
                  </article>
                );
              })}
            </section>
          );
        })}
      </div>
      <div className="legend"><i className="dot red" /> not processed <i className="dot orange" /> in process <i className="dot green" /> ready or done</div>
    </Shell>
  );
}
