import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import AuthScreen from './components/AuthScreen.jsx';
import Dashboard from './components/Dashboard.jsx';
import { analyzeResume, authenticate, parseResume } from './services/api.js';
import { setSession, clearSession } from './store/authSlice.js';
import { analysisStarted, analysisSucceeded, analysisFailed, analysisCleared } from './store/analysisSlice.js';

export default function App() {
  const dispatch = useDispatch();
  const user = useSelector(state => state.auth.user);
  const analysisState = useSelector(state => state.analysis);
  const [authMode, setAuthMode] = useState('signup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resume, setResume] = useState('');
  const [job, setJob] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('analyze');
  const [parsing, setParsing] = useState(false);
  const requestGeneration = useRef(0);
  useEffect(() => { if (!user) document.title = `${authMode === 'signup' ? 'Create account' : 'Sign in'} | AV resume`; }, [user, authMode]);
  const clearPrivateState = () => {
    requestGeneration.current += 1;
    dispatch(analysisCleared()); setResume(''); setJob(''); setFile(null);
    setLoading(false); setParsing(false); setPassword(''); setError(''); setActiveTab('analyze'); dispatch(clearSession());
  };

  async function handleAuthentication(event) {
    event.preventDefault();
    setError('');
    try {
      const data = await authenticate(authMode, { name, email, password });
      const session = { ...data.user, token: data.token };
      dispatch(setSession(session));
    } catch (requestError) { setError(requestError.message); }
  }

  async function handleAnalysis() {
    if (loading || parsing) return;
    if (!resume.trim() && !file) return setError('Paste your resume or upload a file to begin.');
    setLoading(true);
    const generation = requestGeneration.current;
    dispatch(analysisStarted());
    setError('');
    try {
      const data = await analyzeResume(user.token, resume, job, file);
      if (generation !== requestGeneration.current) return;
      if (!data.analysis || typeof data.analysis.score !== 'number') throw new Error('The analysis response was invalid. Please try again.');
      dispatch(analysisSucceeded(data));
      setActiveTab('results');
    } catch (requestError) {
      if (generation !== requestGeneration.current) return;
      if (requestError.status === 401) {
        clearPrivateState();
      }
      dispatch(analysisFailed(requestError.message));
      setError(requestError.message);
    } finally {
      if (generation === requestGeneration.current) setLoading(false);
    }
  }

  async function handlePreview() {
    if (!file || parsing) return;
    const generation = requestGeneration.current;
    setParsing(true); setError('');
    try { const data = await parseResume(user.token, file); if (generation === requestGeneration.current) { setResume(data.text); setFile(null); } }
    catch (requestError) { if (generation === requestGeneration.current) setError(requestError.message); }
    finally { if (generation === requestGeneration.current) setParsing(false); }
  }

  if (!user) {
    return (
      <AuthScreen
        {...{
          authMode,
          setAuthMode,
          name,
          setName,
          email,
          setEmail,
          password,
          setPassword,
          authenticate: handleAuthentication,
          error,
          setError
        }}
      />
    );
  }

  return (
    <Dashboard
      {...{
        user,
        setUser: clearPrivateState,
        activeTab,
        setActiveTab,
        resume,
        setResume,
        job,
        setJob,
        file,
        setFile,
        analysis: analysisState.result,
        loading,
        error,
        setError,
        analyze: handleAnalysis
        , preview: handlePreview, parsing, onLoadAnalysis: result => { dispatch(analysisSucceeded({ analysis: result })); setActiveTab('results'); }, onClearAnalysis: () => dispatch(analysisCleared())
      }}
    />
  );
}
