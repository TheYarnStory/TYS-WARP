import Shell from "../components/Shell";
import { ORDERS, STAGES } from "../demo-data";

const COLS = [["card_made", "On the way"], ["card_received", "Card received"], ["picking", "Picking"], ["ready_pack", "Ready to pack"]];

export default function Stock() {
  return (
    <Shell title="Stock room" active="/stockroom">
      <p className="muted">Orders appear here as soon as the card is made. Tap an order to see its life cycle.</p>
      <div className="kds">
        {COLS.map(([k, l]) => (
          <section key={k}>
            <h3>{l} <span className="count">{ORDERS.filter((o) => o.stage === k).length}</span></h3>
            {ORDERS.filter((o) => o.stage === k).map((o) => (
              <article key={o.id} className={"kcard " + STAGES[o.stage].color}>
                <a className="olink" href={"/lifecycle#" + encodeURIComponent(o.id)}><b>{o.id}</b></a>
                <span>{o.items.reduce((a, i) => a + i.qty, 0)} {o.items.reduce((a, i) => a + i.qty, 0) === 1 ? "piece" : "pieces"}</span>
                {o.emb && <em className="badge">Embroidery handed over</em>}
                {k === "card_made" && <button type="button" className="alt">Mark card received</button>}
              </article>
            ))}
          </section>
        ))}
      </div>
      <div className="legend"><i className="dot red" /> not processed <i className="dot orange" /> in process <i className="dot green" /> tracking recorded or ready</div>
    </Shell>
  );
}
