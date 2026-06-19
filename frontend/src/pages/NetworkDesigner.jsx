import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import fetchApi from '../utils/fetchApi';

export default function NetworkDesigner() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [report, setReport] = useState(null);
  const [newConn, setNewConn] = useState({ from: '', to: '', cost: '' });

  useEffect(() => {
    loadEvent();
  }, [id]);

  const loadEvent = async () => {
    try {
      const data = await fetchApi(`/events/${id}`);
      setEvent(data);
      setReport(null); // Reset report if graph changes
    } catch (err) {
      alert(err.message);
    }
  };

  const handleAddConnection = async (e) => {
    e.preventDefault();
    if (newConn.from === newConn.to) {
      return alert('Cannot connect a location to itself');
    }
    try {
      await fetchApi(`/network/${id}/connections`, {
        method: 'POST',
        body: JSON.stringify(newConn),
      });
      setNewConn({ from: '', to: '', cost: '' });
      loadEvent();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteConnection = async (connId) => {
    try {
      await fetchApi(`/network/${id}/connections/${connId}`, { method: 'DELETE' });
      loadEvent();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleOptimize = async () => {
    try {
      const data = await fetchApi(`/network/${id}/optimize`);
      setReport(data);
    } catch (err) {
      alert(err.message);
    }
  };

  const getLocationName = (locId) => event?.locations.find(l => l.id === locId)?.name || locId;

  if (!event) return <div className="p-8 text-center text-slate-500">Loading...</div>;

  return (
    <div>
      <div className="mb-6 flex justify-between items-center">
        <div>
          <Link to="/" className="text-sm text-blue-600 hover:underline mb-2 inline-block">← Back to Dashboard</Link>
          <h2 className="text-2xl font-bold">Network Optimization: {event.name}</h2>
          <p className="text-slate-500">Add network connection costs and run Prim's Algorithm.</p>
        </div>
        <button onClick={handleOptimize} className="bg-emerald-600 text-white px-5 py-2.5 rounded font-bold shadow hover:bg-emerald-700">
          Run Prim's Optimization
        </button>
      </div>

      {report && (
        <div className="mb-8 bg-blue-50 border border-blue-200 rounded p-6 shadow-sm">
          <h3 className="text-xl font-bold text-blue-900 mb-4">Cost Optimization Report</h3>
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-white p-4 rounded border border-blue-100 text-center">
              <div className="text-xs font-bold text-slate-500 uppercase">Original Setup Cost</div>
              <div className="text-2xl font-bold text-slate-700 mt-1">₹{report.originalCost}</div>
            </div>
            <div className="bg-white p-4 rounded border border-emerald-200 text-center ring-2 ring-emerald-100">
              <div className="text-xs font-bold text-emerald-600 uppercase">Optimized MST Cost</div>
              <div className="text-2xl font-bold text-emerald-700 mt-1">₹{report.optimizedCost}</div>
            </div>
            <div className="bg-white p-4 rounded border border-blue-100 text-center">
              <div className="text-xs font-bold text-blue-600 uppercase">Total Savings</div>
              <div className="text-2xl font-bold text-blue-700 mt-1 flex items-center justify-center gap-1">
                ₹{report.savings} <span className="text-sm">({report.savingsPercentage}%)</span>
              </div>
            </div>
          </div>
          
          {report.savings === 0 && (
            <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 text-yellow-800 rounded text-sm">
              <strong className="font-bold">No optimization possible:</strong> The network you provided is already a Minimum Spanning Tree (it has no redundant paths). To see the algorithm optimize costs, try adding more connections (redundant paths) between the locations!
            </div>
          )}

          <h4 className="font-bold text-blue-900 mb-2">Selected Layout Plan (Minimum Spanning Tree):</h4>
          <ul className="list-disc list-inside space-y-1 text-slate-700 mb-6">
            {report.mstEdges.map(edgeId => {
              const conn = event.connections.find(c => c.id === edgeId);
              if (!conn) return null;
              return (
                <li key={edgeId}>
                  Connect <strong>{getLocationName(conn.from)}</strong> to <strong>{getLocationName(conn.to)}</strong> 
                  <span className="text-emerald-600 font-semibold ml-2">(Cost: ₹{conn.cost})</span>
                </li>
              );
            })}
          </ul>

          {report.stepByStep && report.stepByStep.length > 0 && (
            <div>
              <h4 className="font-bold text-blue-900 mb-2">Step-by-Step Validation Logic:</h4>
              <div className="bg-white border border-blue-100 rounded p-4 text-sm text-slate-600 space-y-3">
                {report.stepByStep.map((step, index) => {
                  const conn = event.connections.find(c => c.id === step.edgeId);
                  return (
                    <div key={index} className="flex gap-3">
                      <div className="font-bold text-blue-500 bg-blue-50 h-6 w-6 flex items-center justify-center rounded-full shrink-0">
                        {index + 1}
                      </div>
                      <div>
                        <strong>Analyzed connection:</strong> {getLocationName(conn.from)} ↔ {getLocationName(conn.to)}<br/>
                        <span className="text-emerald-600 font-medium">Validation:</span> {step.reason}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1">
          <div className="bg-white p-6 border border-slate-200 rounded shadow-sm sticky top-6">
            <h3 className="text-lg font-bold mb-4">Add Connection (Edge)</h3>
            <form onSubmit={handleAddConnection} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">From Location</label>
                <select required className="w-full px-3 py-2 border border-slate-300 rounded focus:outline-none focus:border-blue-500 bg-white" value={newConn.from} onChange={e => setNewConn({...newConn, from: e.target.value})}>
                  <option value="">Select...</option>
                  {event.locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">To Location</label>
                <select required className="w-full px-3 py-2 border border-slate-300 rounded focus:outline-none focus:border-blue-500 bg-white" value={newConn.to} onChange={e => setNewConn({...newConn, to: e.target.value})}>
                  <option value="">Select...</option>
                  {event.locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Cost (₹)</label>
                <input type="number" required min="1" className="w-full px-3 py-2 border border-slate-300 rounded focus:outline-none focus:border-blue-500" value={newConn.cost} onChange={e => setNewConn({...newConn, cost: e.target.value})} />
              </div>
              <button type="submit" className="w-full bg-blue-600 text-white px-4 py-2 rounded font-semibold hover:bg-blue-700">
                Add Edge
              </button>
            </form>
          </div>
        </div>

        <div className="md:col-span-2">
          <div className="bg-white border border-slate-200 rounded shadow-sm overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="p-4 font-semibold text-slate-600">Connection</th>
                  <th className="p-4 font-semibold text-slate-600">Cost</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {event.connections.length === 0 ? (
                  <tr><td colSpan="3" className="p-4 text-center text-slate-500">No connections added yet.</td></tr>
                ) : (
                  event.connections.map(conn => (
                    <tr key={conn.id} className="hover:bg-slate-50">
                      <td className="p-4 text-slate-800">
                        {getLocationName(conn.from)} ↔ {getLocationName(conn.to)}
                      </td>
                      <td className="p-4 font-medium text-slate-700">₹{conn.cost}</td>
                      <td className="p-4 text-right">
                        <button onClick={() => handleDeleteConnection(conn.id)} className="text-rose-600 hover:text-rose-800 font-semibold">Delete</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
