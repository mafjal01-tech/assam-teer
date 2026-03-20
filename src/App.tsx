/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import PreviousResults from './pages/PreviousResults';
import CommonNumbers from './pages/CommonNumbers';
import About from './pages/About';
import AdminLogin from './pages/admin/Login';
import AdminLayout from './pages/admin/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import ManageResults from './pages/admin/ManageResults';
import ManageCommonNumbers from './pages/admin/ManageCommonNumbers';
import Settings from './pages/admin/Settings';

export default function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="assam-guwahati-teer-previous-results" element={<PreviousResults />} />
          <Route path="assam-guwahati-teer-common-number" element={<CommonNumbers />} />
          <Route path="about" element={<About />} />
        </Route>

        {/* Admin Routes */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="results" element={<ManageResults />} />
          <Route path="common-numbers" element={<ManageCommonNumbers />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </Router>
  );
}

