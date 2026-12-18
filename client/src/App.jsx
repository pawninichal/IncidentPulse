import { useCallback, useEffect, useState } from 'react';
import { api } from './api/client';
import { Navbar } from './components/Navbar';
import { MetricsBar } from './components/MetricsBar';
import { IncidentFilters } from './components/IncidentFilters';
import { IncidentList } from './components/IncidentList';
import { IncidentModal } from './components/IncidentModal';
import { IncidentDetailModal } from './components/IncidentDetailModal';
import { RunbookLibrary } from './components/RunbookLibrary';
import { RunbookModal } from './components/RunbookModal';

export default function App() {
  const [activeTab, setActiveTab] = useState('incidents');
  const [stats, setStats] = useState(null);
  const [incidents, setIncidents] = useState([]);
  const [runbooks, setRunbooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [filters, setFilters] = useState({
    q: '',
    status: 'all',
    severity: 'all',
    environment: 'all',
    sort: 'newest',
  });

  const [showIncidentModal, setShowIncidentModal] = useState(false);
  const [incidentInitialRunbookId, setIncidentInitialRunbookId] = useState('');
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [editingRunbook, setEditingRunbook] = useState(undefined);

  const loadData = useCallback(async () => {
    setError('');
    try {
      const [statsRes, incidentsRes, runbooksRes] = await Promise.all([
        api.getStats(),
        api.listIncidents(filters),
        api.listRunbooks(),
      ]);
      setStats(statsRes.data);
      setIncidents(incidentsRes.data);
      setRunbooks(runbooksRes.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleSelectIncident(id) {
    try {
      const res = await api.getIncident(id);
      setSelectedIncident(res.data);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleCreateIncident(payload) {
    await api.createIncident(payload);
    await loadData();
  }

  async function handleUpdateIncident(id, payload) {
    const res = await api.updateIncident(id, payload);
    setSelectedIncident(res.data);
    await loadData();
  }

  async function handleAddTimeline(id, payload) {
    const res = await api.addTimelineEntry(id, payload);
    setSelectedIncident(res.data);
    await loadData();
  }

  async function handleDeleteIncident(id) {
    await api.deleteIncident(id);
    await loadData();
  }

  async function handleSaveRunbook(payload) {
    if (editingRunbook && editingRunbook._id) {
      await api.updateRunbook(editingRunbook._id, payload);
    } else {
      await api.createRunbook(payload);
    }
    await loadData();
  }

  async function handleDeleteRunbook(id) {
    try {
      await api.deleteRunbook(id);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSeedDemo() {
    try {
      await api.seedDemo();
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="app-shell">
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onNewIncident={() => {
          setIncidentInitialRunbookId('');
          setShowIncidentModal(true);
        }}
        onNewRunbook={() => setEditingRunbook(null)}
      />

      <main className="container">
        {error && (
          <div className="alert alert-error">
            <span>{error}</span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={loadData}>
              Retry
            </button>
          </div>
        )}

        <MetricsBar stats={stats} />

        {activeTab === 'incidents' ? (
          <>
            <IncidentFilters filters={filters} onChange={setFilters} />
            <IncidentList
              incidents={incidents}
              loading={loading}
              onSelect={handleSelectIncident}
              onSeedDemo={handleSeedDemo}
            />
          </>
        ) : (
          <RunbookLibrary
            runbooks={runbooks}
            loading={loading}
            onEdit={(rb) => setEditingRunbook(rb)}
            onDelete={handleDeleteRunbook}
            onCreateIncidentFromRunbook={(runbookId) => {
              setIncidentInitialRunbookId(runbookId);
              setShowIncidentModal(true);
            }}
          />
        )}
      </main>

      {showIncidentModal && (
        <IncidentModal
          runbooks={runbooks}
          initialRunbookId={incidentInitialRunbookId}
          onClose={() => setShowIncidentModal(false)}
          onSubmit={handleCreateIncident}
        />
      )}

      {selectedIncident && (
        <IncidentDetailModal
          incident={selectedIncident}
          runbooks={runbooks}
          onClose={() => setSelectedIncident(null)}
          onUpdate={handleUpdateIncident}
          onAddTimeline={handleAddTimeline}
          onDelete={handleDeleteIncident}
        />
      )}

      {editingRunbook !== undefined && (
        <RunbookModal
          initialData={editingRunbook}
          onClose={() => setEditingRunbook(undefined)}
          onSubmit={handleSaveRunbook}
        />
      )}
    </div>
  );
}

