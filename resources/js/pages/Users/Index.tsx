import { Head } from '@inertiajs/react';
import { useState, type ReactNode } from 'react';
import StatusBadge from '@/components/StatusBadge';
import UserModal from '@/components/UserModal';
import AdminLayout from '@/Layouts/AdminLayout';

type User = {
    uuid: string;
    initials: string;
    name: string;
    email: string;
    roles: string[];
    is_admin: boolean;
    deleted_at: string | null;
};

const Index = ({ users }: { users: User[] }) => {
    // Each click on View gets a new key, so reopening works while the last modal is still closing
    const [viewing, setViewing] = useState<{ uuid: string; key: number } | null>(null);
    const view = (uuid: string) => setViewing((current) => ({ uuid, key: (current?.key ?? 0) + 1 }));

    return (
        <>
            <Head title="Users" />
            <h1 className="font-display text-2xl font-semibold">Users</h1>

            <div className="mt-5 overflow-x-auto rounded bg-white ring-1 ring-graphite/8">
                <table className="w-full text-left text-sm whitespace-nowrap">
                    <thead className="border-b border-graphite/8 text-xs text-graphite/60">
                        <tr>
                            <th className="px-4 py-3 font-medium">#</th>
                            <th className="px-4 py-3 font-medium">Initials</th>
                            <th className="px-4 py-3 font-medium">Name</th>
                            <th className="px-4 py-3 font-medium">Email</th>
                            <th className="px-4 py-3 font-medium">Roles</th>
                            <th className="px-4 py-3 font-medium">Admin</th>
                            <th className="px-4 py-3 font-medium">Status</th>
                            <th className="px-4 py-3 font-medium">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-graphite/8">
                        {users.map((user, index) => (
                            <tr key={user.uuid}>
                                <td className="px-4 py-3 text-graphite/60 tabular-nums">{index + 1}</td>
                                <td className="px-4 py-3">
                                    <span className="flex size-9 items-center justify-center rounded-full bg-highlight text-xs font-semibold text-rail">
                                        {user.initials}
                                    </span>
                                </td>
                                <td className="px-4 py-3 font-medium">{user.name}</td>
                                <td className="px-4 py-3">{user.email}</td>
                                <td className="px-4 py-3">{user.roles.join(', ') || 'None'}</td>
                                <td className="px-4 py-3">{user.is_admin ? 'Yes' : 'No'}</td>
                                <td className="px-4 py-3">
                                    <StatusBadge deleted={user.deleted_at !== null} />
                                </td>
                                <td className="px-4 py-3">
                                    <button
                                        type="button"
                                        onClick={() => view(user.uuid)}
                                        aria-label={`View ${user.name}`}
                                        className="h-8 rounded-full cursor-pointer px-4 font-small text-action ring-1 ring-graphite/15 transition hover:bg-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
                                    >
                                        View
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {viewing && (
                <UserModal
                    key={viewing.key}
                    uuid={viewing.uuid}
                    // Ignore a modal that finishes closing after another one was opened
                    onClose={() => setViewing((current) => (current === viewing ? null : current))}
                />
            )}
        </>
    );
};

Index.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;

export default Index;
