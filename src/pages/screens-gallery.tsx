import { useMemo, useState } from 'react';
import { SCREEN_CATALOG } from '../screens/catalog';
import { SCREEN_VIEWS } from '../screens/registry';

export function ScreensGallery() {
  const [query, setQuery] = useState('');
  const [slug, setSlug] = useState('agent-run');
  const items = useMemo(
    () => SCREEN_CATALOG.filter((item) => item.name.toLowerCase().includes(query.toLowerCase()) || item.slug.includes(query.toLowerCase())),
    [query],
  );
  const current = SCREEN_CATALOG.find((item) => item.slug === slug) ?? SCREEN_CATALOG[0];
  const view = SCREEN_VIEWS[current.slug];

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-50 text-slate-900">
      <div className="mx-auto grid max-w-7xl gap-4 p-4 lg:grid-cols-[260px_1fr]">
        <aside className="order-2 rounded-xl border bg-white p-3 lg:order-1 lg:max-h-[80vh]">
          <p className="mb-2 text-sm text-slate-500">{SCREEN_CATALOG.length} screens</p>
          <input aria-label="Search screens" className="mb-2 h-9 w-full rounded-md border px-2 text-sm" value={query} onChange={(event) => setQuery(event.target.value)} />
          <div className="max-h-[40vh] space-y-1 overflow-auto lg:max-h-[70vh]">
            {items.map((item) => (
              <button
                key={item.slug}
                type="button"
                className={`block w-full rounded px-2 py-1 text-left text-sm ${item.slug === slug ? 'bg-blue-50 text-blue-700' : ''}`}
                onClick={() => {
                  setSlug(item.slug);
                  document.getElementById('screen-stage')?.scrollIntoView?.({ block: 'start' });
                }}
              >
                {item.name}
              </button>
            ))}
          </div>
        </aside>
        <main id="screen-stage" className="order-1 min-w-0 space-y-4 lg:order-2">
          <h1 className="text-xl font-semibold">{current.name}</h1>
          <p className="text-sm text-slate-600">{current.summary}</p>
          <div data-screen={current.slug}>{view ? view() : <p>Missing screen {current.slug}</p>}</div>
        </main>
      </div>
    </div>
  );
}
