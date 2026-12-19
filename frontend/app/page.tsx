import { redirect } from 'next/navigation';

// Opening http://localhost:3000 sends you to the dashboard
// (the dashboard sends you to /login if you are not logged in).
export default function Home() {
  redirect('/overview');
}
