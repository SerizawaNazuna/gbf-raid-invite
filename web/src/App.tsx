import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { RaidBoardContainer } from './pages/index';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/raid/:id" element={<RaidBoardContainer />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
