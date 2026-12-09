import { useEffect, useState } from "react";

type Spot = { id: string; title: string };

export default function StorefrontAds() {
  const [spots, setSpots] = useState<Spot[]>([]);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/public/tv-ads", { signal: controller.signal })
      .then(async (response) => response.ok ? response.json() : { items: [] })
      .then(({ items }) => { if (!controller.signal.aborted) setSpots(items); })
      .catch(() => { if (!controller.signal.aborted) setSpots([]); });
    return () => controller.abort();
  }, []);
  const [selected, setSelected] = useState(0);
  const spot = spots[selected];
  if (!spot) return null;
  return (
    <aside className="storefront-ads" aria-label="Reklamy QUALITET TV">
      <h2>Reklama · QUALITET TV</h2>
      <p>{spot.title}</p>
      <video key={spot.id} aria-label={spot.title} controls playsInline preload="none" src={`/api/public/tv-ads/${spot.id}`} />
      {spots.length > 1 && (
        <button type="button" onClick={() => setSelected((selected + 1) % spots.length)}>Następny spot</button>
      )}
    </aside>
  );
}
