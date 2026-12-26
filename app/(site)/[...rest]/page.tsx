import { notFound } from 'next/navigation';

export const generateMetadata = () => ({ title: 'Page not found', robots: { index: false } });
export default function Rest() { notFound(); }
