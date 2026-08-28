import React, { useEffect, useState, useCallback } from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import StatisticsCard from '../components/StatisticsCard';
import KanbanBoard from '../components/KanbanBoard';
import AddApplicationModal from '../components/AddApplicationModal';
import { applicationService } from '../services/applicationService';
import { DashboardResponse, JobApplication } from '../types';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingApplication, setEditingApplication] = useState<JobApplication | null>(null);
  const [toast, setToast] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await applicationService.getDashboard();
      setDashboard(data);
    } catch (err) {
      setError('Failed to load applications');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  function showToast(message: string) {
    setToast(message);
    setTimeout(() => setToast(''), 2500);
  }

  function openAddModal() {
    setEditingApplication(null);
    setModalOpen(true);
  }

  function openEditModal(application: JobApplication) {
    setEditingApplication(application);
    setModalOpen(true);
  }

  async function handleSaved(isEdit: boolean) {
    setModalOpen(false);
    await loadDashboard();
    showToast(isEdit ? 'Application updated successfully' : 'Application added successfully');
  }

  async function handleDelete(id: number) {
    if (!window.confirm('Delete this application? This cannot be undone.')) return;
    try {
      await applicationService.remove(id);
      await loadDashboard();
      showToast('Application deleted successfully');
    } catch {
      showToast('Failed to delete application');
    }
  }

  return (
    <div className="min-h-screen flex bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar userName={user?.name} />

        <main className="flex-1 p-6 overflow-x-hidden">
          <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
            <div>
              <h1 className="text-xl font-semibold text-gray-900">
                Good day, {user?.name?.split(' ')[0]}
              </h1>
              <p className="text-sm text-gray-500">Track and manage your job search</p>
            </div>
            <button
              onClick={openAddModal}
              className="bg-brand-500 hover:bg-brand-600 text-white text-sm font-medium px-4 py-2 rounded-md transition"
            >
              + Add Application
            </button>
          </div>

          {dashboard && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
              <StatisticsCard label="Total" value={dashboard.statistics.total} />
              <StatisticsCard label="Applied" value={dashboard.statistics.applied} />
              <StatisticsCard label="Interviews" value={dashboard.statistics.interview} />
              <StatisticsCard label="Offers" value={dashboard.statistics.offer} />
            </div>
          )}

          {loading && <p className="text-gray-500 text-sm">Loading...</p>}
          {error && <p className="text-red-600 text-sm">{error}</p>}

          {!loading && !error && dashboard && dashboard.applications.length === 0 && (
            <p className="text-gray-500 text-sm">No applications yet. Add your first one.</p>
          )}

          {!loading && !error && dashboard && dashboard.applications.length > 0 && (
            <KanbanBoard
              applications={dashboard.applications}
              onRefresh={loadDashboard}
              onCardClick={openEditModal}
              onDelete={handleDelete}
              onToast={showToast}
            />
          )}
        </main>
      </div>

      {modalOpen && (
        <AddApplicationModal
          existing={editingApplication}
          onClose={() => setModalOpen(false)}
          onSaved={handleSaved}
        />
      )}

      {toast && (
        <div className="fixed bottom-6 right-6 bg-gray-900 text-white text-sm px-4 py-2 rounded-md shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}