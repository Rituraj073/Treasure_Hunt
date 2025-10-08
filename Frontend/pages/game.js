import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Door from '../components/Door';

export default function Game() {
  const router = useRouter();
  const [userId, setUserId] = useState(null);
  const [level, setLevel] = useState(1);
  const [question, setQuestion] = useState(null);
  const [selected, setSelected] = useState(null);
  const [doorOpen, setDoorOpen] = useState(false);
  const [disqualified, setDisqualified] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const id = localStorage.getItem('tqm_userId');
    if (!id) router.push('/');
    else setUserId(id);
  }, []);

  useEffect(() => {
    if (!userId) return;
    fetchQuestion(level);
  }, [userId, level]);

  async function fetchQuestion(lvl) {
    setLoading(true);
    const res = await fetch(`http://localhost:4000/api/questions/${lvl}`, {
      headers: { 'x-user-id': userId }
    });
    if (res.status === 401) {
      alert('Invalid session, please signup again.');
      localStorage.removeItem('tqm_userId');
      router.push('/');
      return;
    }
    const data = await res.json();
    setQuestion(data);
    setSelected(null);
    setDoorOpen(false);
    setDisqualified(false);
    setLoading(false);
  }

  async function handleSelect(idx) {
    if (!question) return;
    setSelected(idx);
    const res = await fetch('http://localhost:4000/api/answer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, level: question.level, selectedIndex: idx })
    });
    const data = await res.json();
    if (!data.correct) {
      setDisqualified(true);
      return;
    }
    setDoorOpen(true);
    setTimeout(() => {
      if (data.finished) {
        alert('🎉 Congratulations, You Won!');
        router.push('/leaderboard');
      } else {
        setLevel(data.nextLevel);
      }
    }, 900);
  }

  if (!userId || loading) return <div className="container center"><p>Loading...</p></div>;

  return (
    <div className="container center">
      <h2>Door {level}</h2>
      {question && (
        <div className="game-area">
          <div className="question-block">
            <p className="question-text">{question.question}</p>
            <Door isOpen={doorOpen} />
          </div>

          <div className="routes">
            {question.options.map((opt, i) => (
              <button key={i} className={`route ${selected===i ? 'selected' : ''}`} onClick={() => handleSelect(i)} disabled={doorOpen || disqualified}>
                {opt}
              </button>
            ))}
          </div>

          {disqualified && (
            <div className="disqualified">
              <h3>Disqualified</h3>
              <p>Wrong route! You can try again by signing up fresh.</p>
              <button onClick={() => router.push('/')}>Restart</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
