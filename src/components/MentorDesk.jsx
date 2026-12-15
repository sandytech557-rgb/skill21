import { useState } from 'react';
import { CalendarPlus, CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { CATEGORIES, DURATIONS, LEVELS } from '../engine/skillswapEngine';
import { formatDateTime } from '../utils/formatters';

export default function MentorDesk({
  state,
  activeMember,
  onCreateOffer,
  onCompleteBooking,
}) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [level, setLevel] = useState(LEVELS[0]);
  const [duration, setDuration] = useState(60);
  const [creditCost, setCreditCost] = useState(3);
  const [slotInput, setSlotInput] = useState('');
  const [slots, setSlots] = useState([]);

  const receivedBookings = state.bookings
    .filter((b) => b.mentorId === activeMember.id)
    .sort((a, b) => new Date(a.startTime) - new Date(b.startTime));

  const getLearnerName = (learnerId) =>
    state.members.find((m) => m.id === learnerId)?.name || 'Learner';

  const handleAddSlot = () => {
    if (!slotInput) return;
    if (!slots.includes(slotInput)) {
      setSlots([...slots, slotInput]);
    }
    setSlotInput('');
  };

  const handleRemoveSlot = (idx) => {
    setSlots(slots.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const res = onCreateOffer({
      title,
      category,
      level,
      duration,
      creditCost,
      slots,
    });
    if (res?.ok) {
      setTitle('');
      setSlots([]);
      setSlotInput('');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Mentor Desk</h1>
        <p className="text-sm text-slate-500">
          Publish new skill offers, manage your teaching schedule, and mark sessions completed to
          earn credits.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Create Offer Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5"
        >
          <h2 className="text-base font-bold text-slate-900">Create New Skill Offer</h2>

          <div>
            <label className="block text-xs font-semibold text-slate-600">Skill Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Intro to Tailwind CSS"
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">Level</label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white"
              >
                {LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600">Duration</label>
              <select
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white"
              >
                {DURATIONS.map((d) => (
                  <option key={d} value={d}>
                    {d} minutes
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Credit Cost (1–5)
              </label>
              <input
                type="number"
                min={1}
                max={5}
                value={creditCost}
                onChange={(e) => setCreditCost(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600">
              Available Time Slots (next 7 days)
            </label>
            <div className="mt-1 flex gap-2">
              <input
                type="datetime-local"
                value={slotInput}
                onChange={(e) => setSlotInput(e.target.value)}
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white"
              />
              <button
                type="button"
                onClick={handleAddSlot}
                className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <Plus className="h-4 w-4" />
                Add
              </button>
            </div>
            {slots.length > 0 && (
              <ul className="mt-2 space-y-1.5">
                {slots.map((s, idx) => (
                  <li
                    key={s}
                    className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-1.5 text-xs text-slate-700"
                  >
                    <span>{formatDateTime(s)}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSlot(idx)}
                      className="text-rose-500 hover:text-rose-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700"
          >
            <CalendarPlus className="h-4 w-4" />
            Publish Skill Offer
          </button>
        </form>

        {/* Received Bookings */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7">
          <h2 className="text-base font-bold text-slate-900">
            Bookings Received (Sorted by Start Time)
          </h2>

          {receivedBookings.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              No learners have booked your skill offers yet.
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {receivedBookings.map((b) => (
                <div
                  key={b.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-slate-500">
                        {b.id}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                          b.status === 'Booked'
                            ? 'bg-blue-100 text-blue-700'
                            : b.status === 'Completed'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {b.status}
                      </span>
                    </div>
                    <p className="mt-1 font-semibold text-slate-900">{b.skillTitle}</p>
                    <p className="text-xs text-slate-600">
                      Learner: {getLearnerName(b.learnerId)} &bull; {formatDateTime(b.startTime)}{' '}
                      &bull; {b.credits} cr
                    </p>
                  </div>

                  {b.status === 'Booked' && (
                    <button
                      onClick={() => onCompleteBooking(b.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Mark Completed
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
