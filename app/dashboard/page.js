import JamesTasksWithArchive from '../../components/dashboard/JamesTasks_with_archive';

export default function DashboardPage() {
  return (
    <main className="p-8 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">My Tasks</h1>
      <JamesTasksWithArchive />
    </main>
  );
}
