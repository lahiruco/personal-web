import { notFound } from 'next/navigation';

/** Any unknown /torquelab/… address: show TorqueLab's own not-found screen inside the app shell. */
export default function MissingPage() {
  notFound();
}
