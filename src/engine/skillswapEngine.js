export const INITIAL_CREDITS = 10;
export const MAX_ACTIVE_BOOKINGS = 3;
export const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];
export const DURATIONS = [30, 60];
export const CATEGORIES = [
  'Programming',
  'Design & UI',
  'Data & AI',
  'Languages',
  'Music & Audio',
  'Academics',
  'Career & Prep',
];

function generateId(prefix) {
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  const time = Date.now().toString(36).slice(-4).toUpperCase();
  return `${prefix}-${time}${rand}`;
}

export function getMemberBalance(state, memberId) {
  const txSum = state.transactions
    .filter((tx) => tx.memberId === memberId)
    .reduce((sum, tx) => sum + tx.amount, 0);
  return INITIAL_CREDITS + txSum;
}

export function getOfferAvailableSlotsCount(offer, now = Date.now()) {
  return offer.slots.filter(
    (slot) => !slot.isBooked && new Date(slot.startTime).getTime() > now
  ).length;
}

export function getOfferAverageRating(state, offerId) {
  const offer = state.offers.find((o) => o.id === offerId);
  const ratedBookings = state.bookings.filter(
    (b) => b.offerId === offerId && typeof b.rating === 'number'
  );
  if (ratedBookings.length === 0) {
    return offer ? offer.baseRating ?? 0 : 0;
  }
  const baseCount = offer?.baseRatingCount ?? 0;
  const baseTotal = (offer?.baseRating ?? 0) * baseCount;
  const newTotal = ratedBookings.reduce((sum, b) => sum + b.rating, 0);
  const totalCount = baseCount + ratedBookings.length;
  return Number(((baseTotal + newTotal) / totalCount).toFixed(1));
}

export function bookSession(state, { learnerId, offerId, slotId }, now = Date.now()) {
  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) {
    return { ok: false, error: 'Skill offer not found.' };
  }

  if (offer.mentorId === learnerId) {
    return { ok: false, error: 'You cannot book your own skill offer.' };
  }

  const slot = offer.slots.find((s) => s.id === slotId);
  if (!slot) {
    return { ok: false, error: 'Selected time slot not found.' };
  }

  if (slot.isBooked) {
    return { ok: false, error: 'This time slot is already booked.' };
  }

  const slotStartMs = new Date(slot.startTime).getTime();
  if (Number.isNaN(slotStartMs) || slotStartMs <= now) {
    return { ok: false, error: 'Cannot book a time slot in the past.' };
  }

  const activeBookings = state.bookings.filter(
    (b) => b.learnerId === learnerId && b.status === 'Booked'
  );

  if (activeBookings.length >= MAX_ACTIVE_BOOKINGS) {
    return {
      ok: false,
      error: `You already have ${MAX_ACTIVE_BOOKINGS} active bookings. Complete or cancel one first.`,
    };
  }

  const slotEndMs = slotStartMs + offer.duration * 60 * 1000;
  const overlapping = activeBookings.find((b) => {
    const bStart = new Date(b.startTime).getTime();
    const bEnd = bStart + b.duration * 60 * 1000;
    return slotStartMs < bEnd && bStart < slotEndMs;
  });

  if (overlapping) {
    return {
      ok: false,
      error: `This slot overlaps with your existing booking "${overlapping.skillTitle}".`,
    };
  }

  const balance = getMemberBalance(state, learnerId);
  if (balance < offer.creditCost) {
    return {
      ok: false,
      error: `Insufficient credits. You have ${balance} credits, but this session costs ${offer.creditCost}.`,
    };
  }

  const bookingId = generateId('BK');
  const nowIso = new Date(now).toISOString();

  const newBooking = {
    id: bookingId,
    offerId: offer.id,
    slotId: slot.id,
    learnerId,
    mentorId: offer.mentorId,
    mentorName: offer.mentorName,
    skillTitle: offer.title,
    category: offer.category,
    duration: offer.duration,
    credits: offer.creditCost,
    startTime: slot.startTime,
    status: 'Booked',
    createdAt: nowIso,
    rating: null,
  };

  const newTx = {
    id: generateId('TX'),
    memberId: learnerId,
    type: 'Booking',
    amount: -offer.creditCost,
    date: nowIso,
    bookingId,
    sessionTitle: offer.title,
    description: `Booked "${offer.title}" with ${offer.mentorName}`,
  };

  const nextOffers = state.offers.map((o) => {
    if (o.id !== offerId) return o;
    return {
      ...o,
      slots: o.slots.map((s) =>
        s.id === slotId ? { ...s, isBooked: true, bookingId } : s
      ),
    };
  });

  return {
    ok: true,
    booking: newBooking,
    message: `Booked "${offer.title}" (${bookingId}). ${offer.creditCost} credits deducted.`,
    state: {
      ...state,
      offers: nextOffers,
      bookings: [newBooking, ...state.bookings],
      transactions: [newTx, ...state.transactions],
    },
  };
}

export function cancelBooking(state, { learnerId, bookingId }, now = Date.now()) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.' };
  }
  if (booking.learnerId !== learnerId) {
    return { ok: false, error: 'You can only cancel your own bookings.' };
  }
  if (booking.status !== 'Booked') {
    return {
      ok: false,
      error: `Cannot cancel a session that is already ${booking.status}.`,
    };
  }

  const startMs = new Date(booking.startTime).getTime();
  const hoursUntilStart = (startMs - now) / (1000 * 60 * 60);
  const refundAmount =
    hoursUntilStart >= 2 ? booking.credits : Math.floor(booking.credits * 0.5);

  const nowIso = new Date(now).toISOString();

  const nextBookings = state.bookings.map((b) =>
    b.id === bookingId
      ? { ...b, status: 'Cancelled', cancelledAt: nowIso, refundAmount }
      : b
  );

  const nextOffers = state.offers.map((o) => {
    if (o.id !== booking.offerId) return o;
    return {
      ...o,
      slots: o.slots.map((s) =>
        s.id === booking.slotId ? { ...s, isBooked: false, bookingId: null } : s
      ),
    };
  });

  const duplicateRefund = state.transactions.some(
    (tx) => tx.bookingId === bookingId && tx.type === 'Refund'
  );

  let nextTransactions = state.transactions;
  if (refundAmount > 0 && !duplicateRefund) {
    const refundTx = {
      id: generateId('TX'),
      memberId: learnerId,
      type: 'Refund',
      amount: refundAmount,
      date: nowIso,
      bookingId,
      sessionTitle: booking.skillTitle,
      description:
        hoursUntilStart >= 2
          ? `100% refund for "${booking.skillTitle}"`
          : `50% late-cancellation refund for "${booking.skillTitle}"`,
    };
    nextTransactions = [refundTx, ...state.transactions];
  }

  return {
    ok: true,
    refundAmount,
    message:
      refundAmount > 0
        ? `Session cancelled. ${refundAmount} credit(s) refunded to your wallet.`
        : 'Session cancelled. No credits refunded (less than 2 hours before start).',
    state: {
      ...state,
      offers: nextOffers,
      bookings: nextBookings,
      transactions: nextTransactions,
    },
  };
}

export function completeBooking(state, { mentorId, bookingId }, now = Date.now()) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.' };
  }
  if (booking.mentorId !== mentorId) {
    return { ok: false, error: 'Only the mentor of this session can mark it completed.' };
  }
  if (booking.status === 'Cancelled') {
    return { ok: false, error: 'Cannot complete a cancelled session.' };
  }
  if (booking.status === 'Completed') {
    return { ok: false, error: 'This session is already marked as Completed.' };
  }

  const startMs = new Date(booking.startTime).getTime();
  if (now < startMs) {
    return {
      ok: false,
      error: 'Cannot mark a session Completed before its scheduled start time.',
    };
  }

  const nowIso = new Date(now).toISOString();
  const duplicateEarning = state.transactions.some(
    (tx) => tx.bookingId === bookingId && tx.type === 'Earning'
  );

  const nextBookings = state.bookings.map((b) =>
    b.id === bookingId ? { ...b, status: 'Completed', completedAt: nowIso } : b
  );

  let nextTransactions = state.transactions;
  if (!duplicateEarning) {
    const earningTx = {
      id: generateId('TX'),
      memberId: mentorId,
      type: 'Earning',
      amount: booking.credits,
      date: nowIso,
      bookingId,
      sessionTitle: booking.skillTitle,
      description: `Earned from teaching "${booking.skillTitle}"`,
    };
    nextTransactions = [earningTx, ...state.transactions];
  }

  return {
    ok: true,
    message: `Session marked Completed! ${booking.credits} credit(s) added to your wallet.`,
    state: {
      ...state,
      bookings: nextBookings,
      transactions: nextTransactions,
    },
  };
}

export function rateBooking(state, { learnerId, bookingId, stars }) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.' };
  }
  if (booking.learnerId !== learnerId) {
    return { ok: false, error: 'You can only rate your own bookings.' };
  }
  if (booking.status !== 'Completed') {
    return { ok: false, error: 'You can only rate Completed sessions.' };
  }
  if (booking.rating !== null && booking.rating !== undefined) {
    return { ok: false, error: 'You have already rated this session.' };
  }
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
    return { ok: false, error: 'Rating must be between 1 and 5 stars.' };
  }

  const nextBookings = state.bookings.map((b) =>
    b.id === bookingId ? { ...b, rating: stars } : b
  );

  return {
    ok: true,
    message: `Thank you! You rated "${booking.skillTitle}" ${stars} star(s).`,
    state: {
      ...state,
      bookings: nextBookings,
    },
  };
}

export function createOffer(
  state,
  { mentorId, title, category, level, duration, creditCost, slots },
  now = Date.now()
) {
  const trimmedTitle = (title || '').trim();
  if (trimmedTitle.length < 3) {
    return { ok: false, error: 'Skill title must be at least 3 characters.' };
  }
  if (!CATEGORIES.includes(category)) {
    return { ok: false, error: 'Please select a valid category.' };
  }
  if (!LEVELS.includes(level)) {
    return { ok: false, error: 'Please select a valid skill level.' };
  }
  const numDuration = Number(duration);
  if (!DURATIONS.includes(numDuration)) {
    return { ok: false, error: 'Duration must be 30 or 60 minutes.' };
  }
  const numCost = Number(creditCost);
  if (!Number.isInteger(numCost) || numCost < 1 || numCost > 5) {
    return { ok: false, error: 'Credit cost must be between 1 and 5.' };
  }
  if (!Array.isArray(slots) || slots.length === 0) {
    return { ok: false, error: 'Please add at least one available time slot.' };
  }

  const validSlots = [];
  for (const s of slots) {
    const ms = new Date(s).getTime();
    if (Number.isNaN(ms) || ms <= now) {
      return { ok: false, error: 'All time slots must be valid future dates/times.' };
    }
    validSlots.push({
      id: generateId('SL'),
      startTime: new Date(ms).toISOString(),
      isBooked: false,
      bookingId: null,
    });
  }

  const mentor = state.members.find((m) => m.id === mentorId);
  if (!mentor) {
    return { ok: false, error: 'Mentor account not found.' };
  }

  const newOffer = {
    id: generateId('OF'),
    title: trimmedTitle,
    mentorId,
    mentorName: mentor.name,
    category,
    level,
    duration: numDuration,
    creditCost: numCost,
    baseRating: 0,
    baseRatingCount: 0,
    slots: validSlots,
  };

  return {
    ok: true,
    offer: newOffer,
    message: `Skill offer "${trimmedTitle}" published with ${validSlots.length} slot(s).`,
    state: {
      ...state,
      offers: [newOffer, ...state.offers],
    },
  };
}
