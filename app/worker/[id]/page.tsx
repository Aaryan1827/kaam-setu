import React from 'react';
import { WorkerProfileClient } from '@/components/WorkerProfileClient';

export default async function WorkerProfilePage({
  params,
}: PageProps<'/worker/[id]'>) {
  const { id } = await params;
  return <WorkerProfileClient id={id} />;
}
