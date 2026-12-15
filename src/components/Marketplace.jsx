import { useMemo, useState } from 'react';
import { Calendar, Clock, Coins, Search, Star, UserCheck } from 'lucide-react';
import {
  CATEGORIES,
  LEVELS,
  getOfferAvailableSlotsCount,
  getOfferAverageRating,
} from '../engine/skillswapEngine';
import { formatDateTime } from '../utils/formatters';

export default function Marketplace({ state, activeMember, onBookSlot }) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [levelFilter, setLevelFilter] = useState('All');
  const [sortBy, setSortBy] = useState('rating-desc');
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [selectedSlotId, setSelectedSlotId] = useState('');

  const enrichedOffers = useMemo(() => {
    const now = Date.now();
    return state.offers.map((offer) => ({
      ...offer,
      availableCount: getOfferAvailableSlotsCount(offer, now),
      avgRating: getOfferAverageRating(state, offer.id),
    }));
  }, [state]);

  const filteredOffers = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = enrichedOffers.filter((offer) => {
      const matchesSearch =
        !q ||
        offer.title.toLowerCase().includes(q) ||
        offer.mentorName.toLowerCase().includes(q);
      const matchesCategory =
        categoryFilter === 'All' || offer.category === categoryFilter;
      const matchesLevel = levelFilter === 'All' || offer.level === levelFilter;
      return matchesSearch && matchesCategory && matchesLevel;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'cost-asc') return a.creditCost - b.creditCost;
      if (sortBy === 'cost-desc') return b.creditCost - a.creditCost;
      return b.avgRating - a.avgRating;
    });
  }, [enrichedOffers, search, categoryFilter, levelFilter, sortBy]);

  const openBookingModal = (offer) => {
    const now = Date.now();
    const firstAvailable = offer.slots.find(
      (s) => !s.isBooked && new Date(s.startTime).getTime() > now
    );
    setSelectedOffer(offer);
    setSelectedSlotId(firstAvailable ? firstAvailable.id : '');
  };

  const handleConfirmBooking = () => {
    if (!selectedOffer || !selectedSlotId) return;
    const result = onBookSlot(selectedOffer.id, selectedSlotId);
    if (result?.ok) {
      setSelectedOffer(null);
      setSelectedSlotId('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-slate-900">Skill Marketplace</h1>
        <p className="text-sm text-slate-500">
          Browse peer-led sessions, filter by topic or level, and book using time credits.
        </p>
      </div>

      {/* Search & Filter Bar */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search skill or mentor..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 outline-none focus:border-blue-500 focus:bg-white"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 focus:bg-white"
        >
          <option value="All">All Categories</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          value={levelFilter}
          onChange={(e) => setLevelFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 focus:bg-white"
        >
          <option value="All">All Levels</option>
          {LEVELS.map((lvl) => (
            <option key={lvl} value={lvl}>
              {lvl}
            </option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 focus:bg-white"
        >
          <option value="rating-desc">Sort: Highest Rated</option>
          <option value="cost-asc">Sort: Credits (Low to High)</option>
          <option value="cost-desc">Sort: Credits (High to Low)</option>
        </select>
      </div>

      {/* Offers Grid */}
      {filteredOffers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          No skill offers match your current search or filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredOffers.map((offer) => {
            const isOwnOffer = offer.mentorId === activeMember.id;
            const isFullyBooked = offer.availableCount === 0;

            return (
              <div
                key={offer.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                      {offer.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {offer.avgRating > 0 ? offer.avgRating.toFixed(1) : 'New'}
                    </span>
                  </div>

                  <h3 className="mt-3 text-lg font-bold text-slate-900">{offer.title}</h3>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
                    <UserCheck className="h-4 w-4 text-slate-400" />
                    {offer.mentorName}
                    {isOwnOffer && (
                      <span className="ml-1 rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-600">
                        You
                      </span>
                    )}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-medium">
                      {offer.level}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 font-medium">
                      <Clock className="h-3.5 w-3.5" />
                      {offer.duration} min
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1 font-semibold text-blue-800">
                      <Coins className="h-3.5 w-3.5" />
                      {offer.creditCost} {offer.creditCost === 1 ? 'credit' : 'credits'}
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  {isFullyBooked ? (
                    <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-bold tracking-wide text-rose-700">
                      FULLY BOOKED
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                      <Calendar className="h-3.5 w-3.5" />
                      {offer.availableCount} {offer.availableCount === 1 ? 'slot' : 'slots'} left
                    </span>
                  )}

                  <button
                    disabled={isOwnOffer || isFullyBooked}
                    onClick={() => openBookingModal(offer)}
                    className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                      isOwnOffer || isFullyBooked
                        ? 'cursor-not-allowed bg-slate-100 text-slate-400'
                        : 'bg-slate-900 text-white hover:bg-blue-700'
                    }`}
                  >
                    {isOwnOffer ? 'Your Offer' : isFullyBooked ? 'Unavailable' : 'Book Session'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Slot Selection Modal */}
      {selectedOffer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold text-slate-900">Select a Time Slot</h2>
            <p className="mt-1 text-sm text-slate-500">
              {selectedOffer.title} with {selectedOffer.mentorName} ({selectedOffer.creditCost}{' '}
              credits)
            </p>

            <div className="mt-4 space-y-2">
              {selectedOffer.slots.map((slot) => {
                const isPast = new Date(slot.startTime).getTime() <= Date.now();
                const disabled = slot.isBooked || isPast;
                return (
                  <label
                    key={slot.id}
                    className={`flex cursor-pointer items-center justify-between rounded-xl border p-3 text-sm transition ${
                      disabled
                        ? 'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-400'
                        : selectedSlotId === slot.id
                        ? 'border-blue-600 bg-blue-50/60 text-slate-900'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="slot"
                        disabled={disabled}
                        checked={selectedSlotId === slot.id}
                        onChange={() => setSelectedSlotId(slot.id)}
                        className="accent-blue-600"
                      />
                      <span className="font-medium">{formatDateTime(slot.startTime)}</span>
                    </div>
                    {slot.isBooked ? (
                      <span className="text-xs font-semibold text-rose-500">Booked</span>
                    ) : isPast ? (
                      <span className="text-xs font-semibold text-slate-400">Past</span>
                    ) : (
                      <span className="text-xs font-semibold text-emerald-600">Available</span>
                    )}
                  </label>
                );
              })}
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setSelectedOffer(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                disabled={!selectedSlotId}
                onClick={handleConfirmBooking}
                className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                Confirm Booking ({selectedOffer.creditCost} cr)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
