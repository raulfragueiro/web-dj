import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import EventRequests from './pages/EventRequests';
import Admin from './pages/Admin';
import Login from './pages/Login';

function App() {
  return (
    <div className="app-container">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/event/:id" element={<EventRequests />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/login" element={<Login />} />
      </Routes>
    </div>
  );
}

export default App;
