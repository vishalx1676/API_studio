import { Activity, Clock3, LogOut, Plus, Sparkles, TerminalSquare } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export default function Sidebar() {
  const { user, logout } = useAuth();
  const link = ({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${isActive ? 'bg-indigo-500/15 text-indigo-200 border border-indigo-400/20' : 'text-slate-400 hover:bg-white/[.04] hover:text-white'}`;
  return <aside className="glass flex w-full flex-col rounded-2xl p-4 lg:sticky lg:top-5 lg:h-[calc(100vh-40px)] lg:w-[248px]">
    <div className="flex items-center gap-3 px-2 py-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 shadow-glow"><TerminalSquare size={21}/></div><div><div className="font-display text-lg font-bold tracking-tight">api<span className="text-violet-300">studio</span></div><div className="text-[10px] uppercase tracking-[.22em] text-slate-500">Developer workspace</div></div></div>
    <div className="mt-8 px-3 text-[10px] font-bold uppercase tracking-[.2em] text-slate-600">Workspace</div>
    <nav className="mt-3 grid gap-1"><NavLink to="/" end className={link}><Plus size={17}/> API Playground</NavLink><NavLink to="/history" className={link}><Clock3 size={17}/> Request history</NavLink></nav>
    <div className="mt-8 rounded-xl border border-indigo-400/15 bg-gradient-to-br from-blue-500/10 to-violet-500/10 p-4"><div className="flex items-center gap-2 text-sm font-semibold text-indigo-100"><Sparkles size={15}/> Built for builders</div><p className="mt-2 text-xs leading-5 text-slate-400">Test endpoints, inspect responses, and keep every run close at hand.</p></div>
    <div className="mt-auto border-t border-white/10 pt-4"><div className="flex items-center gap-3 px-2"><div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-blue-500 to-violet-600 text-sm font-bold">{user?.name?.[0]?.toUpperCase()}</div><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{user?.name}</p><p className="truncate text-xs text-slate-500">{user?.email}</p></div><button title="Sign out" onClick={logout} className="rounded-lg p-2 text-slate-500 hover:bg-white/5 hover:text-white"><LogOut size={17}/></button></div></div>
  </aside>;
}
