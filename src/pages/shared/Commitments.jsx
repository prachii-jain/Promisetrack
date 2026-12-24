import { useState } from 'react';
import { Plus } from 'lucide-react';
import CommitmentForm from '../../components/CommitmentForm';
import CommitmentList from '../../components/CommitmentList';
import { Button, Modal, PageHeader } from '../../components/ui';
import { useApp } from '../../context/AppContext';

export default function Commitments() {
  const { user, scope } = useApp();
  const [adding, setAdding] = useState(false);
  const manage = user.role !== 'employee';
  const title = { admin: 'All Commitments', manager: 'Team Commitments', employee: 'My Commitments' }[user.role];

  return (
    <>
      <PageHeader title={title} subtitle={`${scope.commitments.length} commitments`}>
        {manage && <Button onClick={() => setAdding(true)}><Plus size={16} /> New commitment</Button>}
      </PageHeader>
      <CommitmentList items={scope.commitments} canManage={manage} />
      {adding && (
        <Modal title="New commitment" onClose={() => setAdding(false)}><CommitmentForm onClose={() => setAdding(false)} /></Modal>
      )}
    </>
  );
}
