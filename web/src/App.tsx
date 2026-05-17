import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { RaidBoard } from './pages/RaidBoard';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/raid/:id" element={<RaidBoard />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
