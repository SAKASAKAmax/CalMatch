import Sidebar from "@/components/Dashboard/Sidebar";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="grid grid-cols-[240px_1fr] min-h-screen">
            <Sidebar />
            <main className="bg-[var(--bg-primary)] overflow-y-auto h-screen">
                {children}
            </main>
        </div>
    );
}
