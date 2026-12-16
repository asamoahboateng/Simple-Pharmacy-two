import { Link } from '@inertiajs/react';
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
    children: ReactNode;
};

export default function AuthLayout({ title, description, switchTo, children }: Props) {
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
                <h1 className="font-display text-2xl font-semibold">{title}</h1>
                {description && <p className="mt-1.5 text-sm text-graphite/60">{description}</p>}

                <div className="mt-7">{children}</div>
            </main>

            {/* Footer: a link to the other auth page, such as "No account yet? Create one" */}
            {switchTo && (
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
