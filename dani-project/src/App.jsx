// dani-project/src/App.jsx

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LoginPage from './myComponents/loginPage.jsx';
import DashboardLayout from './myComponents/dashboard.jsx';
// ======================================================================================
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/*" element={<DashboardLayout />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

