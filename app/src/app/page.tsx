import WeekCalendar from '@/components/WeekCalendar';
import { dummyUsers, dummyAvailabilities } from '@/data/dummyData';

export default function Home() {
  return (
    <main className="min-h-screen">
      <WeekCalendar users={dummyUsers} availabilities={dummyAvailabilities} />
    </main>
  );
}
