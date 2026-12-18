import React, { useEffect, useState } from 'react';
import { CheckCircle2, Shield, UserCheck } from 'lucide-react';
import { apiRequest } from '../api';
import { User } from '../types';

interface SettingsViewProps {
  user: User;
  onUserUpdated: (user: User) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ user, onUserUpdated }) => {
  const [fullName, setFullName] = useState(user.full_name);
  const [department, setDepartment] = useState(user.department);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [usersList, setUsersList] = useState<Array<{ id: number; email: string; full_name: string; role: string; department: string }>>([]);

  useEffect(() => {
    if (user.role === 'administrator') {
      apiRequest<{ items: Array<{ id: number; email: string; full_name: string; role: string; department: string }> }>('/api/users')
        .then((res) => setUsersList(res.items))
        .catch(() => {});
    }
  }, [user.role]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedMsg(null);
    const res = await apiRequest<{ user: User }>('/api/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify({ full_name: fullName, department }),
    });
    onUserUpdated(res.user);
    setSavedMsg('Profile updated.');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-xl font-bold text-white">Workspace & Profile Settings</h2>
        <p className="text-xs text-slate-400">Manage your OPERIX profile and role-based workspace permissions.</p>
      </div>

      <div className="glass-panel rounded-2xl p-6">
        <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
          <UserCheck className="h-4 w-4 text-cyan-400" /> My Profile
        </h3>
        {savedMsg && (
          <div className="mb-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" /> {savedMsg}
          </div>
        )}
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs text-slate-400">Full Name</label>
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1 w-full rounded-xl bg-[#070B1A] border border-slate-700 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400">Department</label>
              <input
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="mt-1 w-full rounded-xl bg-[#070B1A] border border-slate-700 px-3 py-2 text-sm text-white"
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 text-xs text-slate-400">
            <div>Email: <span className="text-slate-200">{user.email}</span></div>
            <div>Assigned Role: <span className="capitalize text-cyan-300 font-semibold">{user.role}</span></div>
          </div>
          <button
            type="submit"
            className="rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            Save Profile
          </button>
        </form>
      </div>

      {user.role === 'administrator' && (
        <div className="glass-panel rounded-2xl p-6">
          <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <Shield className="h-4 w-4 text-purple-400" /> Administrator: Workspace Users & Roles
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2 pr-4">Name</th>
                  <th className="py-2 pr-4">Email</th>
                  <th className="py-2 pr-4">Department</th>
                  <th className="py-2">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {usersList.map((u) => (
                  <tr key={u.id}>
                    <td className="py-2.5 pr-4 text-white font-medium">{u.full_name}</td>
                    <td className="py-2.5 pr-4 text-slate-300">{u.email}</td>
                    <td className="py-2.5 pr-4 text-slate-400">{u.department}</td>
                    <td className="py-2.5 capitalize text-cyan-300 font-semibold">{u.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
