export default function AboutDialog({ onClose }) {
  return (
    <div className="overlay" onClick={onClose}>
      <div className="dialog" role="dialog" aria-modal="true" aria-label="About WikiTown" onClick={(e) => e.stopPropagation()}>
        <h2>About WikiTown</h2>
        <p>
          WikiTown is a small illustrated town for exploring Wikipedia without a search box. Wander, pick a place
          that looks interesting, and follow the reading list wherever it goes.
        </p>
        <p className="fine">
          Article text belongs to Wikipedia contributors and is available under CC BY-SA 4.0. Reading lists are
          fetched from Wikipedia as you explore, so Wikipedia sees those requests just as it would on a visit.
          WikiTown itself uses no cookies, accounts or analytics.
        </p>
        <button className="btn-primary" onClick={onClose}>Back to town</button>
      </div>
    </div>
  );
}
