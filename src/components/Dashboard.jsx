import { ArrowRight, BookOpen, Calendar, Clock, Coins, Sparkles } from 'lucide-react';
import { getMemberBalance } from '../engine/skillswapEngine';
import { formatDateTime } from '../utils/formatters';

export default function Dashboard({ state, activeMember, onNavigate }) {
  const balance = getMemberBalance(state, activeMember.id);
  const myBookings = state.bookings.filter((b) => b.learnerId === activeMember.id);
  const upcomingSessions = myBookings
    .filter((b) => b.status === 'Booked')
    .sort((a, b) => new Date(a.startTime) - new Date(b.startTime));
  const myOffers = state.offers.filter((o) => o.mentorId === activeMember.id);
  const recentTransactions = state.transactions
    .filter((tx) => tx.memberId === activeMember.id)
    .slice(0, 5);

  const stats = [
    {
      label: 'Available Credits',
      value: `${balance} cr`,
      icon: Coins,
      color: 'bg-blue-50 text-blue-700',
    },
    {
      label: 'Total Sessions',
      value: myBookings.length,
      icon: Calendar,
      color: 'bg-indigo-50 text-indigo-700',
    },
    {
      label: 'Skills Offered',
      value: myOffers.length,
      icon: BookOpen,
      color: 'bg-slate-100 text-slate-800',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 p-6 text-white shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/20 px-3 py-1 text-xs font-medium text-blue-200">
              <Sparkles className="h-3.5 w-3.5" />
              Peer Skill Exchange &amp; Time-Credit Platform
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
              Welcome back, {activeMember.name}
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              {activeMember.role} &bull; Roll No:{' '}
              <span className="font-semibold text-white">2601030045</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => onNavigate('marketplace')}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-500"
            >
              Explore Marketplace
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => onNavigate('mentor')}
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              Offer a Skill
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-500">{stat.label}</span>
                <div className={`rounded-xl p-2.5 ${stat.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 text-3xl font-bold text-slate-900">{stat.value}</p>
            </div>
          );
        })}
      </div>

      {/* Two-Column Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Upcoming Sessions */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-semibold text-slate-900">Upcoming Sessions</h2>
            <button
              onClick={() => onNavigate('sessions')}
              className="text-xs font-semibold text-blue-700 hover:underline"
            >
              View all
            </button>
          </div>
          {upcomingSessions.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-500">
              No upcoming sessions booked yet. Browse the Skill Marketplace to book one!
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {upcomingSessions.slice(0, 4).map((b) => (
                <li key={b.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{b.skillTitle}</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                      <Clock className="h-3.5 w-3.5" />
                      {formatDateTime(b.startTime)} &bull; with {b.mentorName}
                    </p>
                  </div>
                  <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                    {b.credits} cr
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Recent Transactions */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-semibold text-slate-900">Recent Transactions</h2>
            <button
              onClick={() => onNavigate('wallet')}
              className="text-xs font-semibold text-blue-700 hover:underline"
            >
              Full ledger
            </button>
          </div>
          {recentTransactions.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-500">
              No transactions yet. You start with 10 credits.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentTransactions.map((tx) => (
                <li key={tx.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-medium text-slate-900">{tx.description}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {tx.type} &bull; {formatDateTime(tx.date)}
                    </p>
                  </div>
                  <span
                    className={`text-sm font-bold ${
                      tx.amount >= 0 ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {tx.amount >= 0 ? `+${tx.amount}` : tx.amount} cr
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
