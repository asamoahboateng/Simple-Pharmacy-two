import { Head, Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import AppLogo from '@/components/AppLogo';

type Props = {
    title: string;
    description?: string;
    switchTo?: {
        prompt: string;
        label: string;
        href: string;
    };
    // Show a link to the dashboard instead of the form when someone is already signed in
    guestOnly?: boolean;
    children: ReactNode;
};

export default function AuthLayout({ title, description, switchTo, guestOnly = false, children }: Props) {
    const { auth } = usePage<{ auth?: { user: { name: string } | null } }>().props;
    const signedInUser = guestOnly ? auth?.user : null;

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-paper px-4 py-10 font-sans text-graphite">
            {/* Brand: full logo, linking back to the home page */}
            <Link
                href="/"
                className="mb-8 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-action"
            >
                <AppLogo variant="full" className="h-20 w-auto" />
            </Link>

            {/* Card: page title, optional description, then the form passed in as children */}
            <main className="w-full max-w-sm rounded-[28px] bg-white p-8 shadow-[0_24px_60px_-28px_rgb(15_42_74/0.35)] ring-1 ring-graphite/5">
                {signedInUser ? (
                    <>
                        <Head title="You're logged in" />
                        <h1 className="font-display text-2xl font-semibold">You're logged in</h1>
                        <p className="mt-1.5 text-sm text-graphite/60">Signed in as {signedInUser.name}.</p>

                        <Link
                            href="/dashboard"
                            className="mt-7 flex h-8 w-full items-center justify-center rounded-full bg-action text-sm font-medium text-white transition hover:bg-action-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action active:scale-[.98]"
                        >
                            Go to dashboard
                        </Link>
                    </>
                ) : (
                    <>
                        <h1 className="font-display text-2xl font-semibold">{title}</h1>
                        {description && <p className="mt-1.5 text-sm text-graphite/60">{description}</p>}

                        <div className="mt-7">{children}</div>
                    </>
                )}
            </main>

            {/* Footer: a link to the other auth page, such as "No account yet? Create one" */}
            {switchTo && !signedInUser && (
                <p className="mt-6 text-sm text-graphite/60">
                    {switchTo.prompt}{' '}
                    <Link href={switchTo.href} className="font-medium text-action hover:underline">
                        {switchTo.label}
                    </Link>
                </p>
            )}
        </div>
    );
}
