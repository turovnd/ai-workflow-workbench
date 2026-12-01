import type { Ticket } from '@support-desk/contracts';
import { Link } from 'react-router-dom';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui';
import { ticketPath } from '@/router/paths';

export const DemoExamples = ({ tickets }: { tickets: readonly Ticket[] }) => {
  const signIn = tickets.find((ticket) => ticket.topic === 'account-access');
  const policy = tickets.find((ticket) => ticket.topic === 'retention-gap');
  if (!signIn || !policy) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Try a customer request</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-2">
        <Button asChild variant="outline">
          <Link to={ticketPath(signIn.id)}>Help a customer sign in</Link>
        </Button>
        <Button asChild variant="outline">
          <Link to={ticketPath(policy.id)}>Review a retention question</Link>
        </Button>
      </CardContent>
    </Card>
  );
};
