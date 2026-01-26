import Sidebar from "@/components/Dashboard/Sidebar";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="grid grid-cols-[240px_1fr] h-screen overflow-hidden">
            <Sidebar />
            <main className="bg-[var(--bg-primary)] overflow-hidden">
                {children}
            </main>
        </div>
    );
}
