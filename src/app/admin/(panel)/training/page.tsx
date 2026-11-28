import { readDB } from "@/lib/db";
import { saveCourse, saveTrainingSettings } from "../../actions";
import { AdminHead, Saved } from "../ui";

export const metadata = { title: "Training" };

export default async function TrainingAdmin({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { saved } = await searchParams;
  const db = readDB();
  const blank = { slug: "", title: "", level: "", days: 1, sessionHours: 3, price: 0, summary: "", active: true };
  return (
    <>
      <AdminHead title="Training" sub="Courses and prices feed the training page, the booking form and the home page." />
      <Saved show={!!saved} />
      <h2 className="mb-3 text-[17px] font-medium">Courses</h2>
      <div className="space-y-3">
        {[...db.courses, blank].map((c) => (
          <form key={c.slug || "new"} action={saveCourse} className="grid gap-3 border border-line bg-white p-4 md:grid-cols-12">
            <input type="hidden" name="slug" value={c.slug} />
            <label className="field md:col-span-4">
              <span className="label">{c.slug ? "Title" : "New course title"}</span>
              <input name="title" defaultValue={c.title} className="input" required />
            </label>
            <label className="field md:col-span-2">
              <span className="label">Level</span>
              <input name="level" defaultValue={c.level} className="input" />
            </label>
            <label className="field md:col-span-1">
              <span className="label">Days</span>
              <input name="days" type="number" min={1} defaultValue={c.days} className="input" />
            </label>
            <label className="field md:col-span-2">
              <span className="label">Hours / session</span>
              <input name="sessionHours" type="number" min={1} defaultValue={c.sessionHours} className="input" />
            </label>
            <label className="field md:col-span-3">
              <span className="label">Price ৳</span>
              <input name="price" type="number" min={0} defaultValue={c.price} className="input" />
            </label>
            <label className="field md:col-span-9">
              <span className="label">Summary</span>
              <input name="summary" defaultValue={c.summary} className="input" />
            </label>
            <div className="flex items-end gap-3 md:col-span-3">
              <label className="check !min-h-12 flex-1">
                <input type="checkbox" name="active" defaultChecked={c.active} /> Active
              </label>
              <button className="btn btn-sm">{c.slug ? "Save" : "Add"}</button>
              {c.slug && (
                <button name="delete" value="1" className="link text-[12px] text-bad">
                  Remove
                </button>
              )}
            </div>
          </form>
        ))}
      </div>

      <h2 className="mt-12 mb-3 text-[17px] font-medium">Booking slots & CTH qualification</h2>
      <form action={saveTrainingSettings} className="grid gap-4 border border-line bg-white p-5 md:grid-cols-3">
        <label className="field md:row-span-2">
          <span className="label">Time slots (one per line)</span>
          <textarea name="timeSlots" defaultValue={db.timeSlots.join("\n")} className="input font-mono" rows={5} />
        </label>
        <label className="field md:col-span-2">
          <span className="label">CTH title</span>
          <input name="cthTitle" defaultValue={db.cth.title} className="input" />
        </label>
        <label className="field">
          <span className="label">Qualification number</span>
          <input name="qualificationNumber" defaultValue={db.cth.qualificationNumber} className="input" />
        </label>
        <label className="field">
          <span className="label">Level</span>
          <input name="level" defaultValue={db.cth.level} className="input" />
        </label>
        <label className="field">
          <span className="label">Credits</span>
          <input name="credits" type="number" defaultValue={db.cth.credits} className="input" />
        </label>
        <label className="field">
          <span className="label">Guided learning hours</span>
          <input name="glh" type="number" defaultValue={db.cth.glh} className="input" />
        </label>
        <label className="field">
          <span className="label">Total qualification time</span>
          <input name="tqt" type="number" defaultValue={db.cth.tqt} className="input" />
        </label>
        <label className="field md:col-span-3">
          <span className="label">Image URL</span>
          <input name="image" defaultValue={db.cth.image} className="input font-mono !text-[12.5px]" />
        </label>
        <div>
          <button className="btn btn-sm">Save</button>
        </div>
      </form>
    </>
  );
}
