const express = require('express');
const users = {}; // userId -> { id, name, department, startTime, completedAt, currentLevel }
const leaderboard = []; // { name, department, timeMs }
let nextUserId = 1;


// Signup endpoint
app.post('/api/signup', (req, res) => {
const { name, department } = req.body;
if (!name || !department) return res.status(400).json({ error: 'Missing name or department' });
const id = String(nextUserId++);
const now = Date.now();
users[id] = { id, name, department, startTime: null, completedAt: null, currentLevel: 0 };
return res.json({ userId: id });
});


// Start game: set start time when requesting level 1
app.get('/api/questions/:level', (req, res) => {
const { level } = req.params; // level 1..15
const userId = req.header('x-user-id');
if (!userId || !users[userId]) return res.status(401).json({ error: 'Invalid user' });
const lvl = parseInt(level, 10);
if (isNaN(lvl) || lvl < 1 || lvl > questions.length) return res.status(400).json({ error: 'Invalid level' });
const q = questions[lvl - 1];
// Start timer if first level
if (lvl === 1 && !users[userId].startTime) users[userId].startTime = Date.now();
// Update current level
users[userId].currentLevel = lvl;
// Send question but without correctIndex
const { id, question, options } = q;
return res.json({ id, question, options, level: lvl });
});


// Submit answer
app.post('/api/answer', (req, res) => {
const { userId, level, selectedIndex } = req.body;
if (!userId || !users[userId]) return res.status(401).json({ error: 'Invalid user' });
const lvl = parseInt(level, 10);
if (isNaN(lvl) || lvl < 1 || lvl > questions.length) return res.status(400).json({ error: 'Invalid level' });
const q = questions[lvl - 1];
const isCorrect = q.correctIndex === selectedIndex;
if (!isCorrect) {
// mark as disqualified by setting currentLevel to -1
users[userId].currentLevel = -1;
return res.json({ correct: false });
}
// Correct: if last level, record completion
if (lvl === questions.length) {
users[userId].completedAt = Date.now();
const timeMs = users[userId].completedAt - users[userId].startTime;
leaderboard.push({ name: users[userId].name, department: users[userId].department, timeMs });
// sort leaderboard ascending by time
leaderboard.sort((a, b) => a.timeMs - b.timeMs);
users[userId].currentLevel = lvl;
return res.json({ correct: true, finished: true, timeMs });
}
users[userId].currentLevel = lvl + 1;
return res.json({ correct: true, nextLevel: lvl + 1 });
});


// Leaderboard
app.get('/api/leaderboard', (req, res) => {
// send top 10
const top = leaderboard.slice(0, 50).map(l => ({ name: l.name, department: l.department, timeMs: l.timeMs }));
res.json({ leaderboard: top });
});


const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log('Server running on port', PORT));