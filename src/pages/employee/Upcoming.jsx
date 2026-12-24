import { PageHeader, Select } from '../../components/ui';
import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { daysUntil, statusOf } from '../../utils/helpers';
import { DeadlineList } from '../shared/Overview';

export default function Upcoming() {
  const { scope } = useApp();
  const [range, setRange] = useState('');
  const active = scope.commitments.filter((c) => c.status !== 'Completed').sort((a, b) => a.due.localeCompare(b.due));
  const ahead = active.filter((c) => statusOf(c) !== 'Overdue' && (!range || daysUntil(c.due) <= +range));

  return (
    <>
      <PageHeader title="Upcoming Deadlines" subtitle="Select an item to update progress or request more time">
        <Select label="Range" value={range} onChange={setRange} all="Any time"
          options={[{ value: '3', label: 'Next 3 days' }, { value: '7', label: 'Next 7 days' }, { value: '30', label: 'Next 30 days' }]} />
      </PageHeader>
      <div className="grid gap-4 lg:grid-cols-2">
        <DeadlineList title="Coming up" items={ahead} />
        <DeadlineList title="Overdue" items={active.filter((c) => statusOf(c) === 'Overdue')} />
      </div>
    </>
  );
}
