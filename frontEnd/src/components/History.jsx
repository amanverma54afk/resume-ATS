import React, { useEffect, useState } from 'react';
import { listAnalyses, getAnalysis, deleteAnalysis } from '../services/api.js';

export default function History({ token, onLoadAnalysis, onClearAnalysis }) {
  const [items, setItems] = useState([]);
  const [message, setMessage] = useState('Loading saved analyses…');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    listAnalyses(token).then(data => { if (active) { setItems(data.analyses || []); setMessage(''); } })
      .catch(error => { if (active) setMessage(error.message); });
    return () => { active = false; };
  }, [token]);
  const open = async id => {
    setBusy(true); setMessage('');
    try { const data = await getAnalysis(token, id); onLoadAnalysis(data.analysis.result); }
    catch (error) { setMessage(error.message); } finally { setBusy(false); }
  };
  const remove = async item => {
    if (!window.confirm('Permanently delete this saved analysis and its stored resume file, if any?')) return;
    setBusy(true); setMessage('');
    try { await deleteAnalysis(token, item._id); setItems(previous => previous.filter(entry => entry._id !== item._id)); onClearAnalysis(); setMessage('Analysis deleted.'); }
    catch (error) { setMessage(error.message); } finally { setBusy(false); }
  };
  return <div className="content"><h1>Analysis history</h1><p className="intro-copy">Your most recent saved reports. Delete a report to remove its saved text and stored file, if any.</p>
    {message && <p role="status">{message}</p>}
    {!message && !items.length && <p>No saved analyses yet.</p>}
    {items.map(item => <section className="input-card" key={item._id} style={{marginBottom:12}}><h2>{item.resumeName || 'Resume'}</h2><p>{new Date(item.createdAt).toLocaleString()} · AI estimate: {item.score}/100</p><div style={{display:'flex',gap:12,flexWrap:'wrap'}}><button type="button" className="text-button" disabled={busy} onClick={() => open(item._id)}>Open report</button><button type="button" className="text-button" disabled={busy} onClick={() => remove(item)}>Delete report</button></div></section>)}
  </div>;
}
