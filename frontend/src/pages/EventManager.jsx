import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import fetchApi from '../utils/fetchApi';

export default function EventManager() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [newLocation, setNewLocation] = useState('');

  useEffect(() => {
    loadEvent();
  }, [id]);

  const loadEvent = async () => {
    try {
      const data = await fetchApi(`/events/${id}`);
      setEvent(data);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleAddLocation = async (e) => {
    e.preventDefault();
    try {
      await fetchApi(`/events/${id}/locations`, {
        method: 'POST',
        body: JSON.stringify({ name: newLocation }),
      });
      setNewLocation('');
      loadEvent();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteLocation = async (locId) => {
    try {
      await fetchApi(`/events/${id}/locations/${locId}`, { method: 'DELETE' });
      loadEvent();
    } catch (err) {
      alert(err.message);
    }
  };

  if (!event) return <div className="p-8 text-center text-slate-500">Loading...</div>;

  return (
    <div>
      <div className="mb-6 flex justify-between items-center">
        <div>
          <Link to="/" className="text-sm text-blue-600 hover:underline mb-2 inline-block">← Back to Dashboard</Link>
          <h2 className="text-2xl font-bold">Manage Locations: {event.name}</h2>
          <p className="text-slate-500">Add the physical nodes for your event network graph.</p>
        </div>
      </div>

      <div className="bg-white p-6 border border-slate-200 rounded shadow-sm mb-8">
        <h3 className="text-lg font-bold mb-4">Add Location</h3>
        <form onSubmit={handleAddLocation} className="flex gap-4">
          <input
            type="text"
            required
            placeholder="e.g. Main Stage, Security Gate..."
            className="flex-1 px-3 py-2 border border-slate-300 rounded focus:outline-none focus:border-blue-500"
            value={newLocation}
            onChange={e => setNewLocation(e.target.value)}
          />
          <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded font-semibold hover:bg-blue-700">
            Add Location
          </button>
        </form>
      </div>

      <div className="bg-white border border-slate-200 rounded shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="p-4 font-semibold text-slate-600">Location Name</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {event.locations.length === 0 ? (
              <tr><td colSpan="2" className="p-4 text-center text-slate-500">No locations added yet.</td></tr>
            ) : (
              event.locations.map(loc => (
                <tr key={loc.id} className="hover:bg-slate-50">
                  <td className="p-4 text-slate-800">{loc.name}</td>
                  <td className="p-4 text-right">
                    <button onClick={() => handleDeleteLocation(loc.id)} className="text-sm text-rose-600 hover:text-rose-800 font-semibold">
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
