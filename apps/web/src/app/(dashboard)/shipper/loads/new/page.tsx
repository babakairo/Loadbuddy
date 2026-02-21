import type { Metadata } from 'next';
import { PageHeader } from '@/components/ui/PageHeader';
import { CreateLoadForm } from '@/components/loads/CreateLoadForm';

export const metadata: Metadata = { title: 'Post a Load' };

export default function NewLoadPage() {
  return (
    <div className="p-6 max-w-3xl mx-auto">
      <PageHeader
        title="Post a Load"
        subtitle="Fill in the details below to start receiving bids from transporters"
        className="mb-6"
      />
      <CreateLoadForm />
    </div>
  );
}
