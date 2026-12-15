import { useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  Coins,
  GraduationCap,
  LayoutDashboard,
  Menu,
  RotateCcw,
  Store,
  Wallet as WalletIcon,
  X,
} from 'lucide-react';
import Dashboard from './components/Dashboard';
import Marketplace from './components/Marketplace';
import MentorDesk from './components/MentorDesk';
import MySessions from './components/MySessions';
import Wallet from './components/Wallet';
import {
  bookSession,
  cancelBooking,
  completeBooking,
  createOffer,
  getMemberBalance,
  rateBooking,
} from './engine/skillswapEngine';
import { loadState, resetState, saveState } from './engine/storage';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'marketplace', label: 'Skill Marketplace', icon: Store },
  { id: 'wallet', label: 'My Wallet', icon: WalletIcon },
  { id: 'sessions', label: 'My Sessions', icon: CalendarCheck },
  { id: 'mentor', label: 'Mentor Desk', icon: GraduationCap },
];

export default function App() {
  const [state, setState] = useState(() => loadState());
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  const activeMember =
    state.members.find((m) => m.id === state.activeMemberId) || state.members[0];
  const balance = getMemberBalance(state, activeMember.id);

  const showToast = (type, message) => {
    setToast({ type, message });
  };

  const handleAction = (result) => {
    if (result.ok) {
      setState(result.state);
      showToast('success', result.message);
    } else {
      showToast('error', result.error);
    }
    return result;
  };

  const handleMemberChange = (memberId) => {
    setState((prev) => ({ ...prev, activeMemberId: memberId }));
    const member = state.members.find((m) => m.id === memberId);
    if (member) {
      showToast('success', `Switched to ${member.name}`);
    }
  };

  const handleResetDemo = () => {
    const fresh = resetState();
    setState(fresh);
    showToast('success', 'Demo data has been reset to initial state.');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-slate-950 text-white transition-transform duration-200 lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 font-bold text-white">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight">SkillSwap</span>
              <p className="text-[11px] text-slate-400">Time-Credit Exchange</p>
            </div>
          </div>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-800 p-4">
          <div className="rounded-xl bg-slate-900 p-3 text-xs">
            <p className="text-slate-400">Student Roll Number</p>
            <p className="mt-0.5 font-mono font-bold text-blue-300">2601030045</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Top Header */}
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <span className="hidden rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 sm:inline-block">
                Roll No: 2601030045
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Credit Balance Pill */}
              <div className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-800">
                <Coins className="h-4 w-4 text-blue-600" />
                {balance} cr
              </div>

              {/* Member Switcher */}
              <select
                aria-label="Switch Demo Member"
                value={activeMember.id}
                onChange={(e) => handleMemberChange(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 outline-none focus:border-blue-500"
              >
                {state.members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>

              {/* Reset Demo Button */}
              <button
                onClick={handleResetDemo}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Demo
              </button>
            </div>
          </div>
        </header>

        {/* Toast Notification */}
        {toast && (
          <div className="fixed right-4 bottom-4 z-50 max-w-md">
            <div
              className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg ${
                toast.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-rose-200 bg-rose-50 text-rose-900'
              }`}
            >
              {toast.type === 'success' ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
              ) : (
                <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
              )}
              <span>{toast.message}</span>
            </div>
          </div>
        )}

        {/* Active View */}
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          {activeTab === 'dashboard' && (
            <Dashboard
              state={state}
              activeMember={activeMember}
              onNavigate={setActiveTab}
            />
          )}
          {activeTab === 'marketplace' && (
            <Marketplace
              state={state}
              activeMember={activeMember}
              onBookSlot={(offerId, slotId) =>
                handleAction(
                  bookSession(state, {
                    learnerId: activeMember.id,
                    offerId,
                    slotId,
                  })
                )
              }
            />
          )}
          {activeTab === 'wallet' && (
            <Wallet state={state} activeMember={activeMember} />
          )}
          {activeTab === 'sessions' && (
            <MySessions
              state={state}
              activeMember={activeMember}
              onCancelBooking={(bookingId) =>
                handleAction(
                  cancelBooking(state, {
                    learnerId: activeMember.id,
                    bookingId,
                  })
                )
              }
              onRateBooking={(bookingId, stars) =>
                handleAction(
                  rateBooking(state, {
                    learnerId: activeMember.id,
                    bookingId,
                    stars,
                  })
                )
              }
            />
          )}
          {activeTab === 'mentor' && (
            <MentorDesk
              state={state}
              activeMember={activeMember}
              onCreateOffer={(payload) =>
                handleAction(
                  createOffer(state, {
                    mentorId: activeMember.id,
                    ...payload,
                  })
                )
              }
              onCompleteBooking={(bookingId) =>
                handleAction(
                  completeBooking(state, {
                    mentorId: activeMember.id,
                    bookingId,
                  })
                )
              }
            />
          )}
        </main>
      </div>
    </div>
  );
}
