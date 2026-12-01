import { useSearchParams } from 'react-router-dom';
import { TicketInbox } from '@/components/tickets';
import { useAuth } from '@/hooks';

export const TicketsPage = () => {
  const [params, setParams] = useSearchParams();
  const status = ['open', 'resolved'].includes(params.get('status') ?? '')
    ? params.get('status')!
    : 'all';
  const auth = useAuth();
  return (
    <>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          {status === 'resolved' ? 'Resolved requests' : 'Customer requests'}
        </h1>
        <p className="mt-2 text-muted-foreground">
          Prepare a helpful reply, check its sources and approve it.
        </p>
      </div>
      <TicketInbox
        showExamples={!!auth.session?.demo && status === 'all'}
        status={status}
        onStatus={(value) =>
          setParams(value === 'all' ? {} : { status: value })
        }
      />
    </>
  );
};
