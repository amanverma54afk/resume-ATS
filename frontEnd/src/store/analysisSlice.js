import { createSlice } from '@reduxjs/toolkit';

try { localStorage.removeItem('resumely_analysis'); } catch {}

const analysisSlice = createSlice({
  name: 'analysis',
  initialState: { result: null, status: 'idle', error: '' },
  reducers: {
    analysisStarted: state => { state.status = 'loading'; state.error = ''; },
    analysisSucceeded: (state, action) => {
      state.result = action.payload.analysis;
      state.status = 'succeeded';
    },
    analysisFailed: (state, action) => { state.status = 'failed'; state.error = action.payload; },
    analysisCleared: state => {
      state.result = null;
      state.status = 'idle';
      state.error = '';
      try { localStorage.removeItem('resumely_analysis'); } catch {}
    }
  }
});

export const { analysisStarted, analysisSucceeded, analysisFailed, analysisCleared } = analysisSlice.actions;
export default analysisSlice.reducer;
