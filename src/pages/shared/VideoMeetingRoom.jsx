import { useEffect, useState } from 'react';
import { JitsiMeeting } from '@jitsi/react-sdk';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '../../components/ui';
import { JITSI_DOMAIN, roomName } from '../../config/jitsi';
import { useApp } from '../../context/AppContext';
import { canJoin } from '../../utils/meetings';

export default function VideoMeetingRoom() {
  const { meetingId } = useParams();
  const { user, scope } = useApp();
  const navigate = useNavigate();
  const m = scope.meetings.find((x) => x.id === meetingId);
  const [allowed] = useState(() => !!m && canJoin(m));
  const [name, setName] = useState(user.name);
  const [stage, setStage] = useState('prejoin'); // prejoin, loading, live, error
  const [attempt, setAttempt] = useState(0);
  const leave = () => navigate(`/${user.role}/meetings`);

  // The SDK does not report a blocked or failed script, so time out.
  useEffect(() => {
    if (stage !== 'loading') return undefined;
    const t = setTimeout(() => setStage('error'), 20000);
    return () => clearTimeout(t);
  }, [stage]);

  const join = () => { setAttempt((n) => n + 1); setStage(navigator.onLine ? 'loading' : 'error'); };

  if (!m || !allowed) {
    return <div className="card"><p className="mb-3">You can join only an ongoing meeting you have access to.</p><Button onClick={leave}>Back to meetings</Button></div>;
  }
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-navy-900 text-white">
      <header className="flex items-center justify-between gap-2 px-4 py-3">
        <h1 className="truncate font-bold">{m.title}</h1>
        <Button variant="danger" onClick={leave}>Leave meeting</Button>
      </header>
      {stage === 'prejoin' || stage === 'error' ? (
        <div className="m-auto w-full max-w-sm space-y-3 p-4">
          {stage === 'error' && <p role="alert" className="rounded-lg bg-red-600 p-3 text-sm">The conference could not load. Check your connection or ad blocker, then try again.</p>}
          <label className="block text-sm">Display name
            <input className="input mt-1 text-slate-800" value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <p className="text-sm text-slate-300">This is a real video call on {JITSI_DOMAIN}. Meeting details in PromiseTrack are demo data.</p>
          <Button className="w-full" disabled={!name.trim()} onClick={join}>{stage === 'error' ? 'Try again' : 'Join call'}</Button>
        </div>
      ) : (
        <div className="relative min-h-0 flex-1">
          {stage === 'loading' && <p role="status" className="absolute inset-0 animate-pulse p-8 text-center">Connecting to the conference…</p>}
          <JitsiMeeting
            key={attempt}
            domain={JITSI_DOMAIN}
            roomName={roomName(m)}
            userInfo={{ displayName: name.trim() }}
            configOverwrite={{ prejoinConfig: { enabled: false }, disableDeepLinking: true }}
            getIFrameRef={(el) => { el.style.height = '100%'; }}
            onApiReady={() => setStage('live')}
            onReadyToClose={leave}
          />
        </div>
      )}
    </div>
  );
}
