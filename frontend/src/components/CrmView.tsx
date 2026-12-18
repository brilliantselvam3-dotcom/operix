import React, { useEffect, useState } from 'react';
import { CalendarClock, MessageSquarePlus, Plus, Search, UserPlus } from 'lucide-react';
import { apiRequest } from '../api';
import { useCurrency } from '../currency';
import { Customer, CustomerInteraction } from '../types';

interface CrmViewProps {
  refreshTrigger: number;
  onDataChanged: () => void;
}

export const CrmView: React.FC<CrmViewProps> = ({ refreshTrigger, onDataChanged }) => {
  const { formatMoney } = useCurrency();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [interactions, setInteractions] = useState<CustomerInteraction[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [newCustomer, setNewCustomer] = useState({
    company_name: '',
    contact_name: '',
    email: '',
    phone: '',
    status: 'lead' as Customer['status'],
    enquiry_topic: '',
    follow_up_date: new Date().toISOString().slice(0, 10),
    estimated_value: 25000,
    notes: '',
  });

  const [newInteraction, setNewInteraction] = useState({
    interaction_type: 'call',
    summary: '',
    outcome: '',
  });

  const loadCustomers = async () => {
    try {
      const params = new URLSearchParams({
        search,
        status_filter: statusFilter,
        overdue_only: String(overdueOnly),
      });
      const res = await apiRequest<{ items: Customer[] }>(`/api/crm/customers?${params.toString()}`);
      setCustomers(res.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load CRM records');
    }
  };

  useEffect(() => {
    loadCustomers();
  }, [statusFilter, overdueOnly, refreshTrigger]);

  const openProfile = async (c: Customer) => {
    setSelectedCustomer(c);
    try {
      const res = await apiRequest<{ items: CustomerInteraction[] }>(`/api/crm/customers/${c.id}/interactions`);
      setInteractions(res.items);
    } catch {
      setInteractions([]);
    }
  };

  const handleCreateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await apiRequest('/api/crm/customers', {
        method: 'POST',
        body: JSON.stringify({ ...newCustomer, estimated_value: Number(newCustomer.estimated_value) }),
      });
      setShowAddModal(false);
      setNewCustomer({
        company_name: '',
        contact_name: '',
        email: '',
        phone: '',
        status: 'lead',
        enquiry_topic: '',
        follow_up_date: new Date().toISOString().slice(0, 10),
        estimated_value: 25000,
        notes: '',
      });
      await loadCustomers();
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create customer');
    }
  };

  const handleLogInteraction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer) return;
    try {
      await apiRequest(`/api/crm/customers/${selectedCustomer.id}/interactions`, {
        method: 'POST',
        body: JSON.stringify(newInteraction),
      });
      setNewInteraction({ interaction_type: 'call', summary: '', outcome: '' });
      await openProfile(selectedCustomer);
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to log interaction');
    }
  };

  const handleStatusChange = async (c: Customer, status: Customer['status']) => {
    try {
      await apiRequest(`/api/crm/customers/${c.id}`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      await loadCustomers();
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Customer Relationship Management</h2>
          <p className="text-xs text-slate-400">Track leads, enquiries, follow-up schedules, and interaction history.</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
        >
          <UserPlus className="h-4 w-4" /> Add Customer
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      )}

      <div className="glass-panel rounded-2xl p-4 flex flex-wrap items-center gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadCustomers();
          }}
          className="relative flex-1 min-w-[220px]"
        >
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search company, contact, or enquiry..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl bg-[#070B1A] border border-slate-700/80 pl-9 pr-3 py-1.5 text-sm text-white"
          />
        </form>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl bg-[#070B1A] border border-slate-700/80 px-3 py-1.5 text-sm text-slate-200"
        >
          <option value="All">All Statuses</option>
          <option value="lead">Lead</option>
          <option value="prospect">Prospect</option>
          <option value="active">Active</option>
          <option value="at_risk">At Risk</option>
          <option value="inactive">Inactive</option>
        </select>
        <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={overdueOnly}
            onChange={(e) => setOverdueOnly(e.target.checked)}
            className="rounded border-slate-600 bg-slate-900"
          />
          Overdue Follow-Ups Only
        </label>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className={`${selectedCustomer ? 'lg:col-span-7' : 'lg:col-span-12'} glass-panel rounded-2xl overflow-hidden`}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#0B1228] text-xs uppercase text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3">Company / Contact</th>
                  <th className="px-4 py-3">Enquiry</th>
                  <th className="px-4 py-3">Follow-Up</th>
                  <th className="px-4 py-3">Value</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {customers.map((c) => (
                  <tr
                    key={c.id}
                    onClick={() => openProfile(c)}
                    className={`cursor-pointer hover:bg-slate-800/35 transition-colors ${
                      selectedCustomer?.id === c.id ? 'bg-blue-600/10' : ''
                    }`}
                  >
                    <td className="px-4 py-3">
                      <div className="font-semibold text-white">{c.company_name}</div>
                      <div className="text-xs text-slate-400">{c.contact_name} · {c.email}</div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-300 max-w-xs">{c.enquiry_topic}</td>
                    <td className="px-4 py-3 text-xs">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 ${
                          c.is_overdue ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30' : 'text-slate-300'
                        }`}
                      >
                        <CalendarClock className="h-3 w-3" /> {c.follow_up_date}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-200">{formatMoney(c.estimated_value, 0)}</td>
                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      <select
                        value={c.status}
                        onChange={(e) => handleStatusChange(c, e.target.value as Customer['status'])}
                        className="rounded-lg bg-[#070B1A] border border-slate-700 px-2 py-1 text-xs text-cyan-300 capitalize"
                      >
                        <option value="lead">lead</option>
                        <option value="prospect">prospect</option>
                        <option value="active">active</option>
                        <option value="at_risk">at_risk</option>
                        <option value="inactive">inactive</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {selectedCustomer && (
          <div className="lg:col-span-5 glass-panel rounded-2xl p-5 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-white">{selectedCustomer.company_name}</h3>
                <p className="text-xs text-slate-400">
                  {selectedCustomer.contact_name} · {selectedCustomer.phone}
                </p>
              </div>
              <button
                onClick={() => setSelectedCustomer(null)}
                className="text-xs text-slate-400 hover:text-white cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="rounded-xl bg-[#070B1A]/80 border border-slate-800 p-3 text-xs text-slate-300">
              <div className="font-semibold text-cyan-300 mb-1">Notes & Reminders</div>
              {selectedCustomer.notes || 'No notes recorded.'}
            </div>

            <form onSubmit={handleLogInteraction} className="space-y-2.5 border-t border-slate-800 pt-3">
              <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                <MessageSquarePlus className="h-4 w-4 text-cyan-400" /> Log Interaction
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={newInteraction.interaction_type}
                  onChange={(e) => setNewInteraction({ ...newInteraction, interaction_type: e.target.value })}
                  className="rounded-xl bg-[#070B1A] border border-slate-700 px-3 py-1.5 text-xs text-white"
                >
                  <option value="call">Call</option>
                  <option value="email">Email</option>
                  <option value="meeting">Meeting</option>
                  <option value="follow_up">Follow-Up</option>
                </select>
                <input
                  placeholder="Outcome"
                  value={newInteraction.outcome}
                  onChange={(e) => setNewInteraction({ ...newInteraction, outcome: e.target.value })}
                  className="rounded-xl bg-[#070B1A] border border-slate-700 px-3 py-1.5 text-xs text-white"
                />
              </div>
              <input
                required
                placeholder="Interaction summary..."
                value={newInteraction.summary}
                onChange={(e) => setNewInteraction({ ...newInteraction, summary: e.target.value })}
                className="w-full rounded-xl bg-[#070B1A] border border-slate-700 px-3 py-1.5 text-xs text-white"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-blue-600 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 cursor-pointer"
              >
                Save Interaction
              </button>
            </form>

            <div className="space-y-2 max-h-56 overflow-y-auto pt-2">
              {interactions.map((i) => (
                <div key={i.id} className="rounded-xl bg-[#070B1A]/70 border border-slate-800/80 p-3 text-xs">
                  <div className="flex justify-between text-cyan-300 font-semibold capitalize">
                    <span>{i.interaction_type}</span>
                    <span className="text-[10px] text-slate-500">{new Date(i.created_at).toLocaleDateString()}</span>
                  </div>
                  <p className="text-slate-200 mt-1">{i.summary}</p>
                  {i.outcome && <p className="text-slate-400 mt-0.5">Outcome: {i.outcome}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="glass-panel w-full max-w-lg rounded-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-4">Add Customer / Lead</h3>
            <form onSubmit={handleCreateCustomer} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Company Name"
                  value={newCustomer.company_name}
                  onChange={(e) => setNewCustomer({ ...newCustomer, company_name: e.target.value })}
                  className="rounded-xl bg-[#070B1A] border border-slate-700 px-3 py-2 text-sm text-white"
                />
                <input
                  required
                  placeholder="Contact Name"
                  value={newCustomer.contact_name}
                  onChange={(e) => setNewCustomer({ ...newCustomer, contact_name: e.target.value })}
                  className="rounded-xl bg-[#070B1A] border border-slate-700 px-3 py-2 text-sm text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="email"
                  required
                  placeholder="Email"
                  value={newCustomer.email}
                  onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })}
                  className="rounded-xl bg-[#070B1A] border border-slate-700 px-3 py-2 text-sm text-white"
                />
                <input
                  required
                  placeholder="Phone"
                  value={newCustomer.phone}
                  onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })}
                  className="rounded-xl bg-[#070B1A] border border-slate-700 px-3 py-2 text-sm text-white"
                />
              </div>
              <input
                required
                placeholder="Enquiry Topic"
                value={newCustomer.enquiry_topic}
                onChange={(e) => setNewCustomer({ ...newCustomer, enquiry_topic: e.target.value })}
                className="w-full rounded-xl bg-[#070B1A] border border-slate-700 px-3 py-2 text-sm text-white"
              />
              <div className="grid grid-cols-3 gap-3">
                <select
                  value={newCustomer.status}
                  onChange={(e) => setNewCustomer({ ...newCustomer, status: e.target.value as Customer['status'] })}
                  className="rounded-xl bg-[#070B1A] border border-slate-700 px-3 py-2 text-sm text-white"
                >
                  <option value="lead">Lead</option>
                  <option value="prospect">Prospect</option>
                  <option value="active">Active</option>
                </select>
                <input
                  type="date"
                  required
                  value={newCustomer.follow_up_date}
                  onChange={(e) => setNewCustomer({ ...newCustomer, follow_up_date: e.target.value })}
                  className="rounded-xl bg-[#070B1A] border border-slate-700 px-3 py-2 text-sm text-white"
                />
                <input
                  type="number"
                  min={0}
                  required
                  placeholder="Est. Value"
                  value={newCustomer.estimated_value}
                  onChange={(e) => setNewCustomer({ ...newCustomer, estimated_value: Number(e.target.value) })}
                  className="rounded-xl bg-[#070B1A] border border-slate-700 px-3 py-2 text-sm text-white"
                />
              </div>
              <textarea
                rows={2}
                placeholder="Notes..."
                value={newCustomer.notes}
                onChange={(e) => setNewCustomer({ ...newCustomer, notes: e.target.value })}
                className="w-full rounded-xl bg-[#070B1A] border border-slate-700 px-3 py-2 text-sm text-white"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-xl border border-slate-700 px-4 py-2 text-xs text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  <Plus className="inline h-3.5 w-3.5 mr-1" /> Create Customer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
