import { useEffect, useState } from 'react';

function formatMs(ms) {
  const s = Math.floor(ms / 1000);
  const mm = Math.floor(s / 60);
  const ss = s % 60;
  return `${mm}m ${ss}s`;
}

export default function Leaderboard() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:4000/api/leaderboard')
      .then(r => r.json())
      .then(d => { setRows(d.leaderboard || []); setLoading(false); });
  }, []);

  return (
    <div className="container center">
      <h1>Leaderboard</h1>
      {loading ? <p>Loading...</p> : (
        rows.length === 0 ? <p>No qualifiers yet.</p> : (
          <table className="leaderboard">
            <thead><tr><th>#</th><th>Name</th><th>Department</th><th>Completion Time</th></tr></thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i}><td>{i+1}</td><td>{r.name}</td><td>{r.department}</td><td>{formatMs(r.timeMs)}</td></tr>
              ))}
            </tbody>
          </table>
        )
      )}
      <p><a href="/">Back to signup</a></p>
    </div>
  );
}
