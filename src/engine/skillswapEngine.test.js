import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState } from './seedData.js';
import {
  bookSession,
  cancelBooking,
  completeBooking,
  createOffer,
  getMemberBalance,
  rateBooking,
} from './skillswapEngine.js';

const HOUR = 60 * 60 * 1000;

test('1. Book a 3-credit session with 10 credits -> balance becomes 7', () => {
  const state = createInitialState();
  // mem-1 books OF-102 (Maya Patel, 3 credits)
  const offer = state.offers.find((o) => o.id === 'OF-102');
  const res = bookSession(state, {
    learnerId: 'mem-1',
    offerId: offer.id,
    slotId: offer.slots[0].id,
  });
  assert.equal(res.ok, true);
  assert.equal(getMemberBalance(res.state, 'mem-1'), 7);
});

test('2. Book a 5-credit session with 4 credits -> reject', () => {
  let state = createInitialState();
  // Spend 6 credits first (3 + 3) so mem-1 has 4 credits left
  const of102 = state.offers.find((o) => o.id === 'OF-102'); // 3 cr
  const of111 = state.offers.find((o) => o.id === 'OF-111'); // 3 cr
  state = bookSession(state, {
    learnerId: 'mem-1',
    offerId: of102.id,
    slotId: of102.slots[0].id,
  }).state;
  state = bookSession(state, {
    learnerId: 'mem-1',
    offerId: of111.id,
    slotId: of111.slots[0].id,
  }).state;
  assert.equal(getMemberBalance(state, 'mem-1'), 4);

  const of103 = state.offers.find((o) => o.id === 'OF-103'); // 5 cr
  const res = bookSession(state, {
    learnerId: 'mem-1',
    offerId: of103.id,
    slotId: of103.slots[0].id,
  });
  assert.equal(res.ok, false);
  assert.match(res.error, /Insufficient credits/i);
});

test('3. Book your own offer -> reject', () => {
  const state = createInitialState();
  const of101 = state.offers.find((o) => o.id === 'OF-101'); // owned by mem-1
  const res = bookSession(state, {
    learnerId: 'mem-1',
    offerId: of101.id,
    slotId: of101.slots[0].id,
  });
  assert.equal(res.ok, false);
  assert.match(res.error, /own skill offer/i);
});

test('4. Book an occupied slot -> reject', () => {
  const state = createInitialState();
  const of102 = state.offers.find((o) => o.id === 'OF-102');
  const first = bookSession(state, {
    learnerId: 'mem-1',
    offerId: of102.id,
    slotId: of102.slots[0].id,
  });
  assert.equal(first.ok, true);

  const second = bookSession(first.state, {
    learnerId: 'mem-3',
    offerId: of102.id,
    slotId: of102.slots[0].id,
  });
  assert.equal(second.ok, false);
  assert.match(second.error, /already booked/i);
});

test('5. Try a fourth active booking -> reject', () => {
  let state = createInitialState();
  // mem-1 books 3 cheap sessions (2 + 2 + 1 = 5 credits)
  const of104 = state.offers.find((o) => o.id === 'OF-104'); // 2 cr
  const of107 = state.offers.find((o) => o.id === 'OF-107'); // 2 cr
  const of109 = state.offers.find((o) => o.id === 'OF-109'); // 1 cr
  const of102 = state.offers.find((o) => o.id === 'OF-102'); // 3 cr

  state = bookSession(state, {
    learnerId: 'mem-1',
    offerId: of104.id,
    slotId: of104.slots[0].id,
  }).state;
  state = bookSession(state, {
    learnerId: 'mem-1',
    offerId: of107.id,
    slotId: of107.slots[0].id,
  }).state;
  state = bookSession(state, {
    learnerId: 'mem-1',
    offerId: of109.id,
    slotId: of109.slots[0].id,
  }).state;

  const fourth = bookSession(state, {
    learnerId: 'mem-1',
    offerId: of102.id,
    slotId: of102.slots[0].id,
  });
  assert.equal(fourth.ok, false);
  assert.match(fourth.error, /3 active bookings/i);
});

test('6. Book overlapping sessions -> reject', () => {
  const now = Date.now();
  let state = createInitialState();
  // Create two offers with overlapping slots
  const slotTime = new Date(now + 10 * HOUR).toISOString();
  const offerA = createOffer(
    state,
    {
      mentorId: 'mem-2',
      title: 'Offer A',
      category: 'Design & UI',
      level: 'Beginner',
      duration: 60,
      creditCost: 2,
      slots: [slotTime],
    },
    now
  );
  state = offerA.state;

  const offerB = createOffer(
    state,
    {
      mentorId: 'mem-3',
      title: 'Offer B',
      category: 'Data & AI',
      level: 'Beginner',
      duration: 60,
      creditCost: 2,
      slots: [new Date(now + 10.5 * HOUR).toISOString()],
    },
    now
  );
  state = offerB.state;

  const bookA = bookSession(
    state,
    {
      learnerId: 'mem-1',
      offerId: offerA.offer.id,
      slotId: offerA.offer.slots[0].id,
    },
    now
  );
  assert.equal(bookA.ok, true);

  const bookB = bookSession(
    bookA.state,
    {
      learnerId: 'mem-1',
      offerId: offerB.offer.id,
      slotId: offerB.offer.slots[0].id,
    },
    now
  );
  assert.equal(bookB.ok, false);
  assert.match(bookB.error, /overlaps/i);
});

test('7. Cancel 5 hours before start -> full refund', () => {
  const now = Date.now();
  const state = createInitialState();
  const offerRes = createOffer(
    state,
    {
      mentorId: 'mem-2',
      title: 'Full Refund Test',
      category: 'Design & UI',
      level: 'Beginner',
      duration: 60,
      creditCost: 3,
      slots: [new Date(now + 5 * HOUR).toISOString()],
    },
    now
  );
  const bookRes = bookSession(
    offerRes.state,
    {
      learnerId: 'mem-1',
      offerId: offerRes.offer.id,
      slotId: offerRes.offer.slots[0].id,
    },
    now
  );
  assert.equal(getMemberBalance(bookRes.state, 'mem-1'), 7);

  const cancelRes = cancelBooking(
    bookRes.state,
    { learnerId: 'mem-1', bookingId: bookRes.booking.id },
    now
  );
  assert.equal(cancelRes.ok, true);
  assert.equal(cancelRes.refundAmount, 3);
  assert.equal(getMemberBalance(cancelRes.state, 'mem-1'), 10);
});

test('8. Cancel 1 hour before start -> 50% refund rounded down', () => {
  const now = Date.now();
  const state = createInitialState();
  const offerRes = createOffer(
    state,
    {
      mentorId: 'mem-2',
      title: 'Half Refund Test',
      category: 'Design & UI',
      level: 'Beginner',
      duration: 60,
      creditCost: 3,
      slots: [new Date(now + 1 * HOUR).toISOString()],
    },
    now
  );
  const bookRes = bookSession(
    offerRes.state,
    {
      learnerId: 'mem-1',
      offerId: offerRes.offer.id,
      slotId: offerRes.offer.slots[0].id,
    },
    now
  );
  assert.equal(getMemberBalance(bookRes.state, 'mem-1'), 7);

  const cancelRes = cancelBooking(
    bookRes.state,
    { learnerId: 'mem-1', bookingId: bookRes.booking.id },
    now
  );
  assert.equal(cancelRes.ok, true);
  assert.equal(cancelRes.refundAmount, 1); // floor(3 * 0.5) = 1
  assert.equal(getMemberBalance(cancelRes.state, 'mem-1'), 8);
});

test('9. Cancel completed session -> reject', () => {
  const now = Date.now();
  const state = createInitialState();
  const offerRes = createOffer(
    state,
    {
      mentorId: 'mem-2',
      title: 'Complete Then Cancel',
      category: 'Design & UI',
      level: 'Beginner',
      duration: 60,
      creditCost: 2,
      slots: [new Date(now + 2 * HOUR).toISOString()],
    },
    now
  );
  const bookRes = bookSession(
    offerRes.state,
    {
      learnerId: 'mem-1',
      offerId: offerRes.offer.id,
      slotId: offerRes.offer.slots[0].id,
    },
    now
  );
  const completeRes = completeBooking(
    bookRes.state,
    { mentorId: 'mem-2', bookingId: bookRes.booking.id },
    now + 3 * HOUR
  );
  assert.equal(completeRes.ok, true);

  const cancelRes = cancelBooking(
    completeRes.state,
    { learnerId: 'mem-1', bookingId: bookRes.booking.id },
    now + 3 * HOUR
  );
  assert.equal(cancelRes.ok, false);
  assert.match(cancelRes.error, /already Completed/i);
});

test('10. Complete a session before start -> reject', () => {
  const now = Date.now();
  const state = createInitialState();
  const of102 = state.offers.find((o) => o.id === 'OF-102');
  const bookRes = bookSession(
    state,
    {
      learnerId: 'mem-1',
      offerId: of102.id,
      slotId: of102.slots[0].id,
    },
    now
  );
  const completeRes = completeBooking(
    bookRes.state,
    { mentorId: 'mem-2', bookingId: bookRes.booking.id },
    now
  );
  assert.equal(completeRes.ok, false);
  assert.match(completeRes.error, /before its scheduled start time/i);
});

test('11. Complete a session after start -> mentor earns credits', () => {
  const now = Date.now();
  const state = createInitialState();
  const of102 = state.offers.find((o) => o.id === 'OF-102'); // 3 credits, mem-2
  const bookRes = bookSession(
    state,
    {
      learnerId: 'mem-1',
      offerId: of102.id,
      slotId: of102.slots[0].id,
    },
    now
  );
  const afterStart = new Date(of102.slots[0].startTime).getTime() + 1000;
  const completeRes = completeBooking(
    bookRes.state,
    { mentorId: 'mem-2', bookingId: bookRes.booking.id },
    afterStart
  );
  assert.equal(completeRes.ok, true);
  assert.equal(getMemberBalance(completeRes.state, 'mem-2'), 13);
});

test('12. Rate a session twice -> reject', () => {
  const now = Date.now();
  const state = createInitialState();
  const of102 = state.offers.find((o) => o.id === 'OF-102');
  const bookRes = bookSession(
    state,
    {
      learnerId: 'mem-1',
      offerId: of102.id,
      slotId: of102.slots[0].id,
    },
    now
  );
  const afterStart = new Date(of102.slots[0].startTime).getTime() + 1000;
  const completeRes = completeBooking(
    bookRes.state,
    { mentorId: 'mem-2', bookingId: bookRes.booking.id },
    afterStart
  );
  const firstRate = rateBooking(completeRes.state, {
    learnerId: 'mem-1',
    bookingId: bookRes.booking.id,
    stars: 5,
  });
  assert.equal(firstRate.ok, true);

  const secondRate = rateBooking(firstRate.state, {
    learnerId: 'mem-1',
    bookingId: bookRes.booking.id,
    stars: 4,
  });
  assert.equal(secondRate.ok, false);
  assert.match(secondRate.error, /already rated/i);
});

test('13. Create an offer without a time slot -> reject', () => {
  const state = createInitialState();
  const res = createOffer(state, {
    mentorId: 'mem-1',
    title: 'No Slot Offer',
    category: 'Programming',
    level: 'Beginner',
    duration: 30,
    creditCost: 2,
    slots: [],
  });
  assert.equal(res.ok, false);
  assert.match(res.error, /at least one available time slot/i);
});
