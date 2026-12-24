import { useState } from 'react';
import { useParams } from 'react-router-dom';
import CommitmentForm from '../../components/CommitmentForm';
import ScheduleMeetingModal from '../../components/meetings/ScheduleMeetingModal';
import { ButtonLink, CancelDialog } from '../../components/meetings/bits';
import { Button, Empty, Modal, PageHeader } from '../../components/ui';
import { inviteLink } from '../../config/jitsi';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { fmtDate } from '../../utils/helpers';
import { canCommit, canJoin, canManage, canModify, meetingStatus } from '../../utils/meetings';

export default function MeetingDetails() {
  const { meetingId } = useParams();
  const { data, user, scope, nameOf, teamName, saveMeeting } = useApp();
  const toast = useToast();
  const [modal, setModal] = useState(null);
  const m = scope.meetings.find((x) => x.id === meetingId);
  if (!m) return <Empty text="This meeting is not available to you." />;

  const status = meetingStatus(m);
  const setStatus = (next) => { saveMeeting({ ...m, status: next }); toast(`Meeting ${next.toLowerCase()}`); setModal(null); };
  const made = data.commitments.filter((c) => c.meetingId === m.id);

  return (
    <>
      <PageHeader title={m.title} subtitle={`${fmtDate(m.date)} at ${m.time}, ${m.duration ?? 30} min, ${status}`}>
        <ButtonLink to={`/${user.role}/meetings`} secondary>Back</ButtonLink>
        {canJoin(m) && <ButtonLink to="room">Join meeting</ButtonLink>}
        {canModify(user, m) && (
          <>
            <Button variant="secondary" onClick={() => setModal('edit')}>Edit</Button>
            <Button variant="danger" onClick={() => setModal('cancel')}>Cancel meeting</Button>
          </>
        )}
        {canManage(user, m) && status === 'Ongoing' && <Button variant="success" onClick={() => setStatus('Completed')}>Mark completed</Button>}
      </PageHeader>
      <div className="card space-y-2 text-sm">
        <p>{m.description || 'No description.'}</p>
        <p><b>Agenda:</b> {m.agenda || 'None'}</p>
        <p><b>Organiser:</b> {nameOf(m.organizerId)} ({teamName(m.teamId)})</p>
        <p><b>Participants:</b> {m.attendeeIds.map(nameOf).join(', ') || 'None'}</p>
        {['Upcoming', 'Ongoing'].includes(status) && <p className="break-all"><b>Invite link:</b> {inviteLink(m)}</p>}
        <p><b>Commitments:</b> {made.map((c) => c.title).join(', ') || 'None yet'}</p>
        {canCommit(user, m) && <Button onClick={() => setModal('commit')}>Create commitment</Button>}
      </div>
      {modal === 'edit' && <ScheduleMeetingModal meeting={m} onClose={() => setModal(null)} />}
      {modal === 'cancel' && <CancelDialog meeting={m} onClose={() => setModal(null)} />}
      {modal === 'commit' && (
        <Modal drawer title="Create commitment" onClose={() => setModal(null)}>
          <CommitmentForm defaults={{ meetingId: m.id }} onClose={() => setModal(null)} />
        </Modal>
      )}
    </>
  );
}
