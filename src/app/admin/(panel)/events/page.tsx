import { readDB } from "@/lib/db";
import { saveEvent } from "../../actions";
import { AdminHead, Saved } from "../ui";

export const metadata = { title: "Events" };

export default async function EventsAdmin({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { saved } = await searchParams;
  const db = readDB();
  const blank = { slug: "", title: "", subtitle: "", dates: "", venue: "", image: "", highlights: [] as [string, string][] };
  return (
    <>
      <AdminHead title="Events" sub="Newest first. The first event also appears on the home page." />
      <Saved show={!!saved} />
      <div className="space-y-6">
        {[blank, ...db.events].map((e) => (
          <details key={e.slug || "new"} className="group border border-line bg-white" open={!e.slug ? false : undefined}>
            <summary className="flex cursor-pointer list-none items-center gap-4 px-4 py-3">
              <span className="h-10 w-16 shrink-0 overflow-hidden bg-paper">{e.image && <img src={e.image} alt="" className="h-full w-full object-cover" />}</span>
              <span className="flex-1 text-[14.5px] font-medium">{e.title || "+ Add an event"}</span>
              <span className="font-mono text-[11.5px] text-ink-3">{e.dates}</span>
            </summary>
            <form action={saveEvent} className="grid gap-4 border-t border-line p-4 md:grid-cols-2">
              <input type="hidden" name="slug" value={e.slug} />
              <label className="field md:col-span-2">
                <span className="label">Title</span>
                <input name="title" defaultValue={e.title} className="input" required />
              </label>
              <label className="field">
                <span className="label">Subtitle</span>
                <input name="subtitle" defaultValue={e.subtitle} className="input" />
              </label>
              <label className="field">
                <span className="label">Dates</span>
                <input name="dates" defaultValue={e.dates} className="input" />
              </label>
              <label className="field">
                <span className="label">Venue</span>
                <input name="venue" defaultValue={e.venue} className="input" />
              </label>
              <label className="field">
                <span className="label">Image URL</span>
                <input name="image" defaultValue={e.image} className="input font-mono !text-[12.5px]" />
              </label>
              <label className="field md:col-span-2">
                <span className="label">Highlights — one per line, “Title: text”</span>
                <textarea name="highlights" defaultValue={e.highlights.map(([k, v]) => `${k}: ${v}`).join("\n")} className="input" rows={4} />
              </label>
              <div className="flex gap-4">
                <button className="btn btn-sm">{e.slug ? "Save" : "Add event"}</button>
                {e.slug && (
                  <button name="delete" value="1" className="link text-[12.5px] text-bad">
                    Remove
                  </button>
                )}
              </div>
            </form>
          </details>
        ))}
      </div>
    </>
  );
}
