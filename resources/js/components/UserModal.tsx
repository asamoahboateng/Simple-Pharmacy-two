import { useEffect, useRef, useState, type ReactNode } from 'react';
import StatusBadge from '@/components/StatusBadge';

type UserDetails = {
    initials: string;
    name: string;
    email: string;
    is_admin: boolean;
    roles: string[];
    email_verified_at: string | null;
    created_at: string;
    deleted_at: string | null;
};

const formatDate = (value: string) => new Date(value).toLocaleDateString([], { dateStyle: 'medium' });

export default function UserModal({ uuid, onClose }: { uuid: string; onClose: () => void }) {
    const dialog = useRef<HTMLDialogElement>(null);
    const [user, setUser] = useState<UserDetails | null>(null);
    const [failed, setFailed] = useState(false);

    // showModal traps focus, closes on Escape and returns focus to the View button
    useEffect(() => {
        if (!dialog.current?.open) dialog.current?.showModal();
    }, []);

    useEffect(() => {
        const request = new AbortController();

        const load = async () => {
            try {
                const response = await fetch(`/users/${uuid}`, {
                    headers: { Accept: 'application/json' },
                    signal: request.signal,
                });
                if (!response.ok) throw new Error(`Request failed with status ${response.status}`);

                setUser((await response.json()) as UserDetails);
            } catch {
                if (!request.signal.aborted) setFailed(true);
            }
        };

        void load();
        return () => request.abort();
    }, [uuid]);

    // Stay mounted until the closing animation ends; with reduced motion there is none to wait for
    const finishClosing = async () => {
        const animations = dialog.current?.getAnimations({ subtree: true }) ?? [];
        await Promise.allSettled(animations.map((animation) => animation.finished));
        onClose();
    };

    return (
        <dialog
            ref={dialog}
            aria-labelledby="user-modal-title"
            onClose={finishClosing}
            // The dialog has no padding of its own, so a click directly on it is a click on the backdrop
            onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
            className="m-auto w-[calc(100%-2rem)] max-w-md translate-y-4 scale-95 rounded-[28px] bg-white text-graphite opacity-0 shadow-xl transition-[opacity,translate,scale,overlay,display] transition-discrete duration-250 ease-out backdrop:bg-rail/0 backdrop:transition-[background-color,overlay,display] backdrop:transition-discrete backdrop:duration-250 open:translate-y-0 open:scale-100 open:opacity-100 open:backdrop:bg-rail/40 motion-reduce:transition-none motion-reduce:backdrop:transition-none starting:open:translate-y-4 starting:open:scale-95 starting:open:opacity-0 starting:open:backdrop:bg-rail/0"
        >
            <div className="p-6">
                <h2 id="user-modal-title" className="font-display text-xl font-semibold">
                    User details
                </h2>

                <div className="mt-5 min-h-72">
                    {failed ? (
                        <p role="alert" className="text-sm text-alert">
                            Could not load this user. Close this window and try again.
                        </p>
                    ) : !user ? (
                        <p role="status" className="text-sm text-graphite/60">
                            Loading…
                        </p>
                    ) : (
                        <>
                            <div className="flex items-center gap-3">
                                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-highlight font-semibold text-rail">
                                    {user.initials}
                                </span>
                                <div className="min-w-0">
                                    <p className="truncate font-medium">{user.name}</p>
                                    <p className="truncate text-sm text-graphite/60">{user.email}</p>
                                </div>
                            </div>

                            <dl className="mt-5 divide-y divide-graphite/8 text-sm">
                                <Detail label="Status">
                                    <StatusBadge deleted={user.deleted_at !== null} />
                                </Detail>
                                <Detail label="Admin">{user.is_admin ? 'Yes' : 'No'}</Detail>
                                <Detail label="Roles">{user.roles.join(', ') || 'None'}</Detail>
                                <Detail label="Email verified">
                                    {user.email_verified_at ? formatDate(user.email_verified_at) : 'No'}
                                </Detail>
                                <Detail label="Joined">{formatDate(user.created_at)}</Detail>
                            </dl>
                        </>
                    )}
                </div>

                <button
                    type="button"
                    onClick={() => dialog.current?.close()}
                    className="mt-6 h-10 w-full rounded-full text-sm font-medium ring-1 ring-graphite/15 transition hover:bg-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
                >
                    Close
                </button>
            </div>
        </dialog>
    );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="text-graphite/60">{label}</dt>
            <dd className="text-right">{children}</dd>
        </div>
    );
}
