import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import AdminLayout from '@/Layouts/AdminLayout';

const Dashboard = () => {
    return (
        <>
            <Head title="Dashboard" />
            <h1>Dashboard - Welcome Laravel Go</h1>
        </>
    );
};

Dashboard.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;

export default Dashboard;
