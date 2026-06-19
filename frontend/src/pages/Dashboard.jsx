import React, { useState, useEffect } from 'react';
import { useAuth } from '../App';
import fetchApi from '../utils/fetchApi';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [newEventName, setNewEventName] = useState('');

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      const data = await fetchApi('/events');
      setEvents(data);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    try {
      await fetchApi('/events', {
        method: 'POST',
        body: JSON.stringify({ name: newEventName }),
      });
      setNewEventName('');
      loadEvents();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Event Dashboard</h2>
      </div>

      {user.role === 'Event Manager' && (
        <form onSubmit={handleCreateEvent} className="mb-8 flex gap-4 p-4 bg-white border border-slate-200 rounded shadow-sm">
          <input
            type="text"
            required
            placeholder="New Event Name..."
            className="flex-1 px-3 py-2 border border-slate-300 rounded focus:outline-none focus:border-blue-500"
            value={newEventName}
            onChange={e => setNewEventName(e.target.value)}
          />
          <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded font-semibold hover:bg-blue-700">
            Create Event
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {events.map(event => (
          <div key={event.id} className="bg-white border border-slate-200 rounded p-5 shadow-sm hover:shadow-md transition-shadow">
            <h3 className="text-lg font-bold mb-4">{event.name}</h3>
            <div className="flex gap-2">
              {user.role === 'Event Manager' && (
                <Link to={`/events/${event.id}/manage`} className="flex-1 text-center bg-slate-100 hover:bg-slate-200 text-slate-800 py-2 rounded text-sm font-semibold">
                  Manage Locations
                </Link>
              )}
              {user.role === 'Network Engineer' && (
                <Link to={`/events/${event.id}/network`} className="flex-1 text-center bg-blue-100 hover:bg-blue-200 text-blue-800 py-2 rounded text-sm font-semibold">
                  Optimize Network
                </Link>
              )}
            </div>
          </div>
        ))}
        {events.length === 0 && (
          <div className="col-span-full text-center p-8 text-slate-500 border border-slate-200 rounded bg-white border-dashed">
            No events found.
          </div>
        )}
      </div>
    </div>
  );
}
