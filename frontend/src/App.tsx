import React, { useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Header } from "./components/Header";
import { Sidebar } from "./components/Sidebar";
import { About } from "./pages/About";
import { Dashboard } from "./pages/Dashboard";
import { EditIssue } from "./pages/EditIssue";
import { IssueDetails } from "./pages/IssueDetails";
import { Issues } from "./pages/Issues";
import { ReportIssue } from "./pages/ReportIssue";

function getPageTitle(pathname: string): string {
  if (pathname === "/") {
    return "Dashboard";
  }
  if (pathname === "/issues") {
    return "Issue Management";
  }
  if (pathname === "/report") {
    return "Report New Issue";
  }
  if (pathname === "/about") {
    return "About CampusFix";
  }
  if (pathname.endsWith("/edit")) {
    return "Edit Issue";
  }
  if (pathname.startsWith("/issues/")) {
    return "Issue Details";
  }
  return "CampusFix";
}

const AppShell: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const pageTitle = getPageTitle(location.pathname);

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header title={pageTitle} onMenuToggle={() => setSidebarOpen((prev) => !prev)} />

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/issues" element={<Issues />} />
              <Route path="/report" element={<ReportIssue />} />
              <Route path="/issues/:issueId" element={<IssueDetails />} />
              <Route path="/issues/:issueId/edit" element={<EditIssue />} />
              <Route path="/about" element={<About />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
};

export default App;
