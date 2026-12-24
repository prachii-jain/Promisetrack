import { lazy, useEffect } from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import DashboardLayout from './components/DashboardLayout';
import { useApp } from './context/AppContext';
import { ForgotPassword, Login, Register } from './pages/auth/AuthPages';
import Landing from './pages/public/Landing';

// Dashboard pages (and the chart library) load only after sign-in.
const Overview = lazy(() => import('./pages/shared/Overview'));
const Commitments = lazy(() => import('./pages/shared/Commitments'));
const Meetings = lazy(() => import('./pages/shared/Meetings'));
const MeetingDetails = lazy(() => import('./pages/shared/MeetingDetails'));
const VideoMeetingRoom = lazy(() => import('./pages/shared/VideoMeetingRoom'));
const PromiseChain = lazy(() => import('./pages/shared/PromiseChain'));
const Notifications = lazy(() => import('./pages/shared/Notifications'));
const Analytics = lazy(() => import('./pages/shared/Analytics'));
const Profile = lazy(() => import('./pages/shared/Profile'));
const People = lazy(() => import('./pages/admin/People'));
const Teams = lazy(() => import('./pages/admin/Teams'));
const Upcoming = lazy(() => import('./pages/employee/Upcoming'));
const fromManager = (name) => lazy(() => import('./pages/manager/ManagerPages').then((m) => ({ default: m[name] })));
const MyTeam = fromManager('MyTeam');
const CreateCommitment = fromManager('CreateCommitment');
const DeadlineRequests = fromManager('DeadlineRequests');

const ROUTES = {
  admin: {
    employees: <People key="employee" role="employee" />, managers: <People key="manager" role="manager" />, teams: <Teams />,
    commitments: <Commitments />, meetings: <Meetings />, chain: <PromiseChain />, analytics: <Analytics />,
    notifications: <Notifications />, settings: <Profile />,
  },
  manager: {
    team: <MyTeam />, meetings: <Meetings />, create: <CreateCommitment />, commitments: <Commitments />, chain: <PromiseChain />,
    requests: <DeadlineRequests />, analytics: <Analytics />, notifications: <Notifications />, profile: <Profile />,
  },
  employee: {
    commitments: <Commitments />, deadlines: <Upcoming />, meetings: <Meetings />, chain: <PromiseChain />,
    notifications: <Notifications />, profile: <Profile />,
  },
};

function Guard({ role }) {
  const { user } = useApp();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={`/${user.role}`} replace />;
  return <DashboardLayout />;
}

const NotFound = () => (
  <div className="flex min-h-screen flex-col items-center justify-center gap-3">
    <h1 className="text-4xl font-bold text-navy-900">404</h1>
    <p>That page does not exist.</p>
    <Link to="/" className="font-semibold text-navy-600 underline">Back to home</Link>
  </div>
);

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0); // braces: newer browsers return a Promise here
  }, [pathname]);

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      {Object.entries(ROUTES).map(([role, pages]) => (
        <Route key={role} path={`/${role}`} element={<Guard role={role} />}>
          <Route index element={<Overview />} />
          <Route path="meetings/:meetingId" element={<MeetingDetails />} />
          <Route path="meetings/:meetingId/room" element={<VideoMeetingRoom />} />
          {Object.entries(pages).map(([path, element]) => <Route key={path} path={path} element={element} />)}
        </Route>
      ))}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
