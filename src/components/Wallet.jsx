import { ArrowDownLeft, ArrowUpRight, Coins, RotateCcw } from 'lucide-react';
import { INITIAL_CREDITS, getMemberBalance } from '../engine/skillswapEngine';
import { formatDateTime } from '../utils/formatters';

export default function Wallet({ state, activeMember }) {
  const balance = getMemberBalance(state, activeMember.id);
  const transactions = state.transactions.filter(
    (tx) => tx.memberId === activeMember.id
  );

  const badgeForType = (type) => {
    if (type === 'Booking') {
      return {
        bg: 'bg-rose-50 text-rose-700',
        icon: ArrowUpRight,
      };
    }
    if (type === 'Refund') {
      return {
        bg: 'bg-amber-50 text-amber-700',
        icon: RotateCcw,
      };
    }
    return {
      bg: 'bg-emerald-50 text-emerald-700',
      icon: ArrowDownLeft,
    };
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Wallet</h1>
        <p className="text-sm text-slate-500">
          Your time-credit balance and complete immutable transaction ledger.
        </p>
      </div>

      {/* Balance Card */}
      <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-blue-900 p-6 text-white shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-blue-200">Current Credit Balance</p>
            <p className="mt-1 flex items-center gap-2 text-4xl font-extrabold">
              <Coins className="h-8 w-8 text-amber-400" />
              {balance} <span className="text-xl font-semibold text-blue-200">credits</span>
            </p>
          </div>
          <div className="rounded-xl bg-white/10 px-4 py-3 text-xs text-blue-100">
            <p>Starting Member Grant: {INITIAL_CREDITS} credits</p>
            <p className="mt-1">Ledger Entries: {transactions.length}</p>
          </div>
        </div>
      </div>

      {/* Transaction Ledger */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="text-base font-semibold text-slate-900">Transaction History</h2>
        </div>

        {transactions.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No transactions recorded yet. You have {INITIAL_CREDITS} starting credits.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3">Type</th>
                  <th className="px-6 py-3">Related Session</th>
                  <th className="px-6 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.map((tx) => {
                  const badge = badgeForType(tx.type);
                  const Icon = badge.icon;
                  return (
                    <tr key={tx.id} className="hover:bg-slate-50/70">
                      <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                        {formatDateTime(tx.date)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${badge.bg}`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                          {tx.type}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-medium text-slate-900">{tx.sessionTitle}</p>
                        <p className="text-xs text-slate-500">
                          {tx.description} &bull; {tx.bookingId}
                        </p>
                      </td>
                      <td
                        className={`whitespace-nowrap px-6 py-4 text-right font-bold ${
                          tx.amount >= 0 ? 'text-emerald-600' : 'text-rose-600'
                        }`}
                      >
                        {tx.amount >= 0 ? `+${tx.amount}` : tx.amount} cr
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
