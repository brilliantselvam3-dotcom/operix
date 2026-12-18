import React, { useEffect, useState } from 'react';
import { CheckCircle, Clock, Edit, LogIn, LogOut, UserPlus } from 'lucide-react';
import { apiRequest } from '../api';
import { ActivityLog, Employee, User } from '../types';

interface EmployeesViewProps {
  user: User;
  refreshTrigger: number;
  onDataChanged: () => void;
}

export const EmployeesView: React.FC<EmployeesViewProps> = ({ user, refreshTrigger, onDataChanged }) => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<string[]>([]);
  const [department, setDepartment] = useState('All');
  const [summary, setSummary] = useState<Record<string, number>>({});
  const [correctionLogs, setCorrectionLogs] = useState<ActivityLog[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [correctingEmp, setCorrectingEmp] = useState<Employee | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [newEmp, setNewEmp] = useState({
    employee_code: '',
    full_name: '',
    email: '',
    department: 'Operations',
    designation: '',
  });

  const [correctionForm, setCorrectionForm] = useState({
    status: 'present' as 'present' | 'absent' | 'late' | 'half_day',
    check_in: '08:45',
    check_out: '17:30',
    notes: '',
  });

  const canManageHR = user.role === 'administrator' || user.role === 'manager';

  const loadData = async () => {
    try {
      const [empRes, repRes] = await Promise.all([
        apiRequest<{ items: Employee[]; departments: string[] }>(
          `/api/employees?department=${encodeURIComponent(department)}`
        ),
        apiRequest<{ summary: Record<string, number>; correction_logs: ActivityLog[] }>(
          '/api/employees/attendance/report'
        ),
      ]);
      setEmployees(empRes.items);
      setDepartments(empRes.departments);
      setSummary(repRes.summary);
      setCorrectionLogs(repRes.correction_logs);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load employees');
    }
  };

  useEffect(() => {
    loadData();
  }, [department, refreshTrigger]);

  const handleAttendanceAction = async (employeeId: number, action: 'check_in' | 'check_out') => {
    setError(null);
    try {
      await apiRequest('/api/employees/attendance', {
        method: 'POST',
        body: JSON.stringify({ employee_id: employeeId, action }),
      });
      await loadData();
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Attendance action failed');
    }
  };

  const handleCorrectionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!correctingEmp) return;
    setError(null);
    try {
      await apiRequest('/api/employees/attendance', {
        method: 'POST',
        body: JSON.stringify({
          employee_id: correctingEmp.id,
          action: 'correct',
          ...correctionForm,
        }),
      });
      setCorrectingEmp(null);
      await loadData();
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Correction failed');
    }
  };

  const handleCreateEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await apiRequest('/api/employees', {
        method: 'POST',
        body: JSON.stringify(newEmp),
      });
      setShowAddModal(false);
      setNewEmp({ employee_code: '', full_name: '', email: '', department: 'Operations', designation: '' });
      await loadData();
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to register employee');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Employee & Attendance Management</h2>
          <p className="text-xs text-slate-400">Daily check-in/out tracking, departmental attendance, and audited corrections.</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="rounded-xl bg-[#070B1A] border border-slate-700 px-3 py-2 text-xs text-slate-200"
          >
            <option value="All">All Departments</option>
            {departments.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
          {canManageHR && (
            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              <UserPlus className="h-4 w-4" /> Register Employee
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      )}

      {/* Daily Summary Pills */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Present', val: summary.present || 0, color: 'text-emerald-400' },
          { label: 'Late', val: summary.late || 0, color: 'text-amber-400' },
          { label: 'Half Day', val: summary.half_day || 0, color: 'text-sky-400' },
          { label: 'Absent', val: summary.absent || 0, color: 'text-rose-400' },
        ].map((s) => (
          <div key={s.label} className="glass-card rounded-2xl p-4">
            <div className="text-xs text-slate-400">{s.label} Today</div>
            <div className={`mt-1 text-2xl font-bold ${s.color}`}>{s.val}</div>
          </div>
        ))}
      </div>

      {/* Employee Table */}
      <div className="glass-panel rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#0B1228] text-xs uppercase text-slate-400 border-b border-slate-800">
              <tr>
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Today Status</th>
                <th className="px-4 py-3">Check-In / Out</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {employees.map((emp) => (
                <tr key={emp.id} className="hover:bg-slate-800/30">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-white">{emp.full_name}</div>
                    <div className="text-xs text-slate-400">{emp.employee_code} · {emp.designation}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-300">{emp.department}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                        emp.today_status === 'present'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : emp.today_status === 'late'
                          ? 'bg-amber-500/15 text-amber-300'
                          : emp.today_status === 'absent'
                          ? 'bg-rose-500/15 text-rose-300'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {emp.today_status ? emp.today_status.replace('_', ' ') : 'Not Recorded'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-300">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-cyan-400" />
                      {emp.check_in || '--:--'} / {emp.check_out || '--:--'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => handleAttendanceAction(emp.id, 'check_in')}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 text-xs text-emerald-300 hover:bg-emerald-500/25 cursor-pointer"
                      >
                        <LogIn className="h-3 w-3" /> In
                      </button>
                      <button
                        onClick={() => handleAttendanceAction(emp.id, 'check_out')}
                        className="inline-flex items-center gap-1 rounded-lg bg-blue-500/15 border border-blue-500/30 px-2.5 py-1 text-xs text-cyan-300 hover:bg-blue-500/25 cursor-pointer"
                      >
                        <LogOut className="h-3 w-3" /> Out
                      </button>
                      {canManageHR && (
                        <button
                          onClick={() => {
                            setCorrectingEmp(emp);
                            setCorrectionForm({
                              status: emp.today_status || 'present',
                              check_in: emp.check_in || '08:45',
                              check_out: emp.check_out || '17:30',
                              notes: emp.attendance_notes || '',
                            });
                          }}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
                          title="Correct attendance record"
                        >
                          <Edit className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Audit Log for Corrections */}
      <div className="glass-panel rounded-2xl p-5">
        <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
          <CheckCircle className="h-4 w-4 text-cyan-400" /> Attendance Correction Audit Log
        </h3>
        {correctionLogs.length === 0 ? (
          <p className="text-xs text-slate-400">No attendance corrections recorded yet.</p>
        ) : (
          <div className="space-y-2">
            {correctionLogs.map((log) => (
              <div key={log.id} className="rounded-xl bg-[#070B1A]/80 border border-slate-800 px-3.5 py-2.5 text-xs">
                <span className="font-semibold text-cyan-300">{log.actor_name}:</span>{' '}
                <span className="text-slate-300">{log.details}</span>
                <span className="ml-2 text-[10px] text-slate-500">{new Date(log.created_at).toLocaleString()}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Register Employee Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="glass-panel w-full max-w-md rounded-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-4">Register Employee</h3>
            <form onSubmit={handleCreateEmployee} className="space-y-3">
              <input
                required
                placeholder="Employee ID (e.g. EMP-1009)"
                value={newEmp.employee_code}
                onChange={(e) => setNewEmp({ ...newEmp, employee_code: e.target.value })}
                className="w-full rounded-xl bg-[#070B1A] border border-slate-700 px-3 py-2 text-sm text-white"
              />
              <input
                required
                placeholder="Full Name"
                value={newEmp.full_name}
                onChange={(e) => setNewEmp({ ...newEmp, full_name: e.target.value })}
                className="w-full rounded-xl bg-[#070B1A] border border-slate-700 px-3 py-2 text-sm text-white"
              />
              <input
                type="email"
                required
                placeholder="Work Email"
                value={newEmp.email}
                onChange={(e) => setNewEmp({ ...newEmp, email: e.target.value })}
                className="w-full rounded-xl bg-[#070B1A] border border-slate-700 px-3 py-2 text-sm text-white"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Department"
                  value={newEmp.department}
                  onChange={(e) => setNewEmp({ ...newEmp, department: e.target.value })}
                  className="rounded-xl bg-[#070B1A] border border-slate-700 px-3 py-2 text-sm text-white"
                />
                <input
                  required
                  placeholder="Designation"
                  value={newEmp.designation}
                  onChange={(e) => setNewEmp({ ...newEmp, designation: e.target.value })}
                  className="rounded-xl bg-[#070B1A] border border-slate-700 px-3 py-2 text-sm text-white"
                />
              </div>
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
                  Register
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Correct Attendance Modal */}
      {correctingEmp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="glass-panel w-full max-w-md rounded-2xl p-6">
            <h3 className="text-lg font-bold text-white">Correct Attendance: {correctingEmp.full_name}</h3>
            <p className="text-xs text-slate-400 mt-1">All corrections are permanently recorded in the audit log.</p>
            <form onSubmit={handleCorrectionSubmit} className="mt-4 space-y-3">
              <select
                value={correctionForm.status}
                onChange={(e) =>
                  setCorrectionForm({
                    ...correctionForm,
                    status: e.target.value as 'present' | 'absent' | 'late' | 'half_day',
                  })
                }
                className="w-full rounded-xl bg-[#070B1A] border border-slate-700 px-3 py-2 text-sm text-white"
              >
                <option value="present">Present</option>
                <option value="late">Late</option>
                <option value="half_day">Half Day</option>
                <option value="absent">Absent</option>
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder="Check-In (HH:MM)"
                  value={correctionForm.check_in}
                  onChange={(e) => setCorrectionForm({ ...correctionForm, check_in: e.target.value })}
                  className="rounded-xl bg-[#070B1A] border border-slate-700 px-3 py-2 text-sm text-white"
                />
                <input
                  placeholder="Check-Out (HH:MM)"
                  value={correctionForm.check_out}
                  onChange={(e) => setCorrectionForm({ ...correctionForm, check_out: e.target.value })}
                  className="rounded-xl bg-[#070B1A] border border-slate-700 px-3 py-2 text-sm text-white"
                />
              </div>
              <input
                required
                placeholder="Correction reason..."
                value={correctionForm.notes}
                onChange={(e) => setCorrectionForm({ ...correctionForm, notes: e.target.value })}
                className="w-full rounded-xl bg-[#070B1A] border border-slate-700 px-3 py-2 text-sm text-white"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCorrectingEmp(null)}
                  className="rounded-xl border border-slate-700 px-4 py-2 text-xs text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  Save Correction
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
