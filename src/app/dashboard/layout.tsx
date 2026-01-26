import Sidebar from "@/components/Dashboard/Sidebar";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="sidebar-layout">
            <Sidebar />
            <main className="bg-[var(--bg-primary)] overflow-y-auto">
                {children}
            </main>
        </div>
    );
}
