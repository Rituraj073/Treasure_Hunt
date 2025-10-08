import { useState } from 'react';
import { useRouter } from 'next/router';


export default function Signup() {
const [name, setName] = useState('');
const [department, setDepartment] = useState('');
const [loading, setLoading] = useState(false);
const router = useRouter();


async function handleSubmit(e) {
e.preventDefault();
setLoading(true);
const res = await fetch('http://localhost:4000/api/signup', {
method: 'POST', headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({ name, department })
});
const data = await res.json();
if (data.userId) {
// Save token locally - simple prototype
localStorage.setItem('tqm_userId', data.userId);
router.push('/game');
} else {
alert(data.error || 'Signup failed');
}
setLoading(false);
}


return (
<div className="container center">
<h1>TQM Treasure Hunt</h1>
<form onSubmit={handleSubmit} className="card">
<label>Name</label>
<input value={name} onChange={e => setName(e.target.value)} required />
<label>Department</label>
<input value={department} onChange={e => setDepartment(e.target.value)} required />
<button type="submit" disabled={loading}>{loading ? 'Signing up...' : 'Sign up & Start'}</button>
</form>
<p><a href="/leaderboard">View Leaderboard</a></p>
</div>
);
}