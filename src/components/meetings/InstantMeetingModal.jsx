import { useState } from 'react';
import { Link } from 'react-router-dom';
import { inviteLink } from '../../config/jitsi';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { isoDate, uid } from '../../utils/helpers';
import { Button, Modal, Select } from '../ui';

export default function InstantMeetingModal({ onClose }) {
  const { data, user, scope, saveMeeting } = useApp();
  const toast = useToast();
  const [teamId, setTeamId] = useState(scope.teams[0]?.id ?? '');
  const [meeting, setMeeting] = useState(null);

  const start = () => {
    const m = {
      id: uid('m'), roomCode: uid('room') + uid('k'), title: 'Instant meeting', date: isoDate(), time: new Date().toTimeString().slice(0, 5),
      duration: 60, teamId, organizerId: user.id, agenda: '', description: '', location: 'Online',
      attendeeIds: data.users.filter((u) => u.role === 'employee' && u.teamId === teamId).map((u) => u.id),
    };
    saveMeeting(m);
    setMeeting(m);
  };
  const copy = () => navigator.clipboard.writeText(inviteLink(meeting)).then(() => toast('Link copied'), () => toast('Select the link and copy it'));

  return (
    <Modal title="Instant meeting" onClose={onClose}>
      {!meeting ? (
        <div className="flex flex-wrap gap-2">
          <Select label="Team to invite" value={teamId} onChange={setTeamId} options={scope.teams.map((t) => ({ value: t.id, label: t.name }))} />
          <Button onClick={start} disabled={!teamId}>Start meeting</Button>
        </div>
      ) : (
        <div className="space-y-3 text-sm">
          <p>Meeting ID: <b className="break-all">{meeting.roomCode}</b></p>
          <input className="input" readOnly aria-label="Invitation link" value={inviteLink(meeting)} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={copy}>Copy link</Button>
            <Link to={`/${user.role}/meetings/${meeting.id}/room`}><Button>Join meeting</Button></Link>
          </div>
        </div>
      )}
    </Modal>
  );
}
