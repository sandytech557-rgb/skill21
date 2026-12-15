import { Calendar, Clock, Star, XCircle } from 'lucide-react';
import { formatDateOnly, formatTimeOnly } from '../utils/formatters';

export default function MySessions({ state, activeMember, onCancelBooking, onRateBooking }) {
  const bookings = state.bookings.filter((b) => b.learnerId === activeMember.id);

  const statusBadge = (status) => {
    if (status === 'Booked') return 'bg-blue-50 text-blue-700';
    if (status === 'Completed') return 'bg-emerald-50 text-emerald-700';
    return 'bg-rose-50 text-rose-700';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Sessions</h1>
        <p className="text-sm text-slate-500">
          Manage your booked sessions, cancel with automatic refund rules, and rate completed
          sessions.
        </p>
      </div>

      {bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          You have not booked any sessions yet. Visit the Skill Marketplace to get started.
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div
              key={b.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-slate-500">{b.id}</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusBadge(
                      b.status
                    )}`}
                  >
                    {b.status}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                    {b.credits} cr
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">{b.skillTitle}</h3>
                <p className="text-sm text-slate-600">Mentor: {b.mentorName}</p>
                <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatDateOnly(b.startTime)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {formatTimeOnly(b.startTime)} ({b.duration} min)
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {b.status === 'Booked' && (
                  <button
                    onClick={() => onCancelBooking(b.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                  >
                    <XCircle className="h-4 w-4" />
                    Cancel Session
                  </button>
                )}

                {b.status === 'Completed' && (
                  <div className="flex items-center gap-1.5">
                    {b.rating ? (
                      <span className="inline-flex items-center gap-1 rounded-xl bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        Rated {b.rating}/5
                      </span>
                    ) : (
                      <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5">
                        <span className="mr-1 text-xs font-medium text-slate-600">Rate:</span>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            onClick={() => onRateBooking(b.id, star)}
                            title={`Rate ${star} star(s)`}
                            className="text-slate-300 transition hover:scale-110 hover:text-amber-400"
                          >
                            <Star className="h-4 w-4 fill-current" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {b.status === 'Cancelled' && typeof b.refundAmount === 'number' && (
                  <span className="text-xs font-medium text-slate-500">
                    Refunded: {b.refundAmount} cr
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
