import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal, X, PawPrint } from "lucide-react";
import { Button, Empty } from "../components/ui";
import { PetCard } from "../components/Common";
import { useStore } from "../store/store";
import { ageGroup } from "../data/shelter";

const groups = [
  ["species", "Animal", [["dog", "Dogs"], ["cat", "Cats"]]],
  ["age", "Age", [["baby", "Puppy / kitten"], ["young", "Young"], ["adult", "Adult"], ["senior", "Senior"]]],
  ["size", "Size", [["small", "Small"], ["medium", "Medium"], ["large", "Large"]]],
  ["sex", "Sex", [["female", "Female"], ["male", "Male"]]],
];
const compat = [["kids", "Good with kids"], ["dogs", "Good with dogs"], ["cats", "Good with cats"], ["apartment", "OK in an apartment"], ["first", "Good first pet"]];

export default function Pets() {
  const { pets } = useStore();
  const [params, setParams] = useSearchParams();
  const get = (k) => params.get(k) || "";
  const flags = (params.get("with") || "").split(",").filter(Boolean);
  const sort = get("sort") || "waiting";
  const showAll = get("all") === "1";

  const set = (k, v) => {
    const next = new URLSearchParams(params);
    v ? next.set(k, v) : next.delete(k);
    setParams(next, { replace: true });
  };
  const toggleFlag = (f) => set("with", (flags.includes(f) ? flags.filter((x) => x !== f) : [...flags, f]).join(","));

  const list = useMemo(() => {
    const out = pets.filter((p) =>
      (showAll || p.status === "available") &&
      (!get("species") || p.species === get("species")) &&
      (!get("age") || ageGroup(p.ageMonths) === get("age")) &&
      (!get("size") || p.size === get("size")) &&
      (!get("sex") || p.sex === get("sex")) &&
      flags.every((f) => (f === "apartment" ? p.garden !== "required" : f === "first" ? p.firstTimeOk : p.goodWith[f]))
    );
    const by = {
      waiting: (a, b) => Number(Boolean(b.urgent)) - Number(Boolean(a.urgent)) || b.arrivedDaysAgo - a.arrivedDaysAgo,
      newest: (a, b) => a.arrivedDaysAgo - b.arrivedDaysAgo,
      youngest: (a, b) => a.ageMonths - b.ageMonths,
      oldest: (a, b) => b.ageMonths - a.ageMonths,
    }[sort];
    return out.sort(by);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pets, params]);

  const active = groups.filter(([k]) => get(k)).length + flags.length;

  return (
    <div className="container-x py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-6xl font-semibold">Adopt</h1>
          <p className="mt-2 text-pebble">{list.length} {list.length === 1 ? "friend" : "friends"} {showAll ? "in our care and recently adopted" : "looking for a home"}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 rounded-full border border-straw bg-white px-4 py-2 text-sm font-bold"><input type="checkbox" checked={showAll} onChange={(e) => set("all", e.target.checked ? "1" : "")} className="accent-[#EE7F3B]" /> Show reserved & adopted</label>
          <select value={sort} onChange={(e) => set("sort", e.target.value === "waiting" ? "" : e.target.value)} aria-label="Sort" className="h-11 rounded-full border border-straw bg-white px-4 text-sm font-bold">
            <option value="waiting">Waiting the longest</option>
            <option value="newest">Newest arrivals</option>
            <option value="youngest">Youngest</option>
            <option value="oldest">Oldest</option>
          </select>
        </div>
      </div>

      <div className="mt-8 rounded-[1.75rem] bg-hay p-5">
        <p className="mb-3 flex items-center gap-2 text-sm font-extrabold"><SlidersHorizontal size={16} /> Filter</p>
        <div className="flex flex-wrap gap-x-6 gap-y-4">
          {groups.map(([k, label, opts]) => (
            <div key={k}>
              <p className="mb-1.5 text-xs font-extrabold uppercase tracking-widest text-pebble">{label}</p>
              <div className="flex flex-wrap gap-1.5">
                {opts.map(([v, l]) => (
                  <button key={v} type="button" aria-pressed={get(k) === v} onClick={() => set(k, get(k) === v ? "" : v)} className={`rounded-full px-3.5 py-1.5 text-sm font-bold transition ${get(k) === v ? "bg-bark text-oat" : "bg-white hover:bg-honey/40"}`}>{l}</button>
                ))}
              </div>
            </div>
          ))}
          <div>
            <p className="mb-1.5 text-xs font-extrabold uppercase tracking-widest text-pebble">Lifestyle</p>
            <div className="flex flex-wrap gap-1.5">
              {compat.map(([v, l]) => (
                <button key={v} type="button" aria-pressed={flags.includes(v)} onClick={() => toggleFlag(v)} className={`rounded-full px-3.5 py-1.5 text-sm font-bold transition ${flags.includes(v) ? "bg-sage text-white" : "bg-white hover:bg-honey/40"}`}>{l}</button>
              ))}
            </div>
          </div>
        </div>
        {active > 0 && <button type="button" onClick={() => setParams({}, { replace: true })} className="mt-4 flex items-center gap-1 text-sm font-bold text-carrot"><X size={14} /> Clear {active} {active === 1 ? "filter" : "filters"}</button>}
      </div>

      <div className="mt-10">
        {list.length === 0 ? (
          <Empty icon={PawPrint} title="No one matches all of that" text="Try removing a filter. New friends arrive every week." action={<Button onClick={() => setParams({}, { replace: true })}>Clear filters</Button>} />
        ) : (
          <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:grid-cols-4">{list.map((p) => <PetCard key={p.id} pet={p} />)}</div>
        )}
      </div>
    </div>
  );
}
