import { Head, Link } from '@inertiajs/react';
import { useState, type ReactNode } from 'react';
import AppLogo from '@/components/AppLogo';

type Props = {
    signedIn: boolean;
};

// The three words in the logo's tagline. Each one owns a row of the blister pack.
const jobs = [
    {
        name: 'Manage',
        text: 'Receive stock and keep quantities and expiry dates up to date.',
        capsule: 'bg-[#1473e6]',
    },
    {
        name: 'Track',
        text: 'See what is running low, what expires soon and what each shift sold.',
        capsule: 'bg-action',
    },
    {
        name: 'Serve',
        text: 'Fill prescriptions and ring up sales at the counter.',
        capsule: 'bg-[#16a34a]',
    },
];

const Welcome = ({ signedIn }: Props) => {
    const [lit, setLit] = useState<number | null>(null);

    const entry = signedIn ? { href: '/dashboard', label: 'Open dashboard' } : { href: '/login', label: 'Sign in' };

    return (
        <div className="flex min-h-screen flex-col bg-paper font-sans text-graphite">
            <Head title="Welcome" />

            <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-5 md:px-8">
                <AppLogo variant="full" className="h-12 w-auto md:h-14" />
                <Link
                    href={entry.href}
                    className="rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap text-rail transition-colors hover:bg-highlight focus-visible:outline-2 focus-visible:outline-action"
                >
                    {entry.label}
                </Link>
            </header>

            <main className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-5 pt-6 pb-14 md:px-8 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
                <div>
                    <h1 className="max-w-[14ch] font-display text-5xl leading-[1.02] font-semibold tracking-tight text-balance text-rail md:text-6xl">
                        Run the whole pharmacy from one counter
                    </h1>

                    {/* Pointing at a word lights up its row of capsules */}
                    <dl className="mt-9 flex max-w-md flex-col gap-1">
                        {jobs.map((job, row) => (
                            <div
                                key={job.name}
                                onMouseEnter={() => setLit(row)}
                                onMouseLeave={() => setLit(null)}
                                className={`-mx-4 grid grid-cols-[5.5rem_1fr] gap-3 rounded-2xl px-4 py-3 transition-colors ${
                                    lit === row ? 'bg-highlight' : ''
                                }`}
                            >
                                <dt className="font-display text-lg leading-6 font-semibold text-rail">{job.name}</dt>
                                <dd className="text-[15px] leading-6 text-graphite/75">{job.text}</dd>
                            </div>
                        ))}
                    </dl>

                    <Link
                        href={entry.href}
                        className="mt-8 inline-flex h-12 items-center rounded-full bg-action px-7 font-medium text-white transition hover:bg-action-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action active:scale-[.98]"
                    >
                        {entry.label}
                    </Link>
                </div>

                {/* Blister pack: decorative, so screen readers skip it */}
                <div
                    aria-hidden="true"
                    className="mx-auto flex w-full max-w-md rotate-3 flex-col gap-3 rounded-[36px] bg-rail p-5 shadow-[0_40px_80px_-36px_rgb(15_42_74/0.7)] sm:p-7"
                >
                    {jobs.map((job, row) => (
                        <div
                            key={job.name}
                            onMouseEnter={() => setLit(row)}
                            onMouseLeave={() => setLit(null)}
                            className={`grid grid-cols-4 gap-3 transition-opacity duration-300 ${
                                lit === null || lit === row ? 'opacity-100' : 'opacity-35'
                            }`}
                        >
                            {[0, 1, 2, 3].map((column) => (
                                <span
                                    key={column}
                                    className="flex justify-center rounded-[28px] bg-rail-soft py-4 shadow-[inset_0_3px_8px_rgb(0_0_0/0.35)]"
                                >
                                    <span
                                        style={{ transitionDelay: `${column * 40}ms` }}
                                        className={`flex h-20 w-9 flex-col overflow-hidden rounded-full shadow-[0_8px_14px_-6px_rgb(0_0_0/0.6)] transition-transform duration-300 ease-out motion-reduce:transition-none sm:h-24 sm:w-11 ${
                                            lit === row ? '-translate-y-1.5 rotate-12' : ''
                                        }`}
                                    >
                                        <span className={`flex-1 ${job.capsule}`} />
                                        <span className="flex-1 bg-white" />
                                    </span>
                                </span>
                            ))}
                        </div>
                    ))}
                </div>
            </main>
        </div>
    );
};

// This page has its own header. The fragment matters: returning the bare page
// makes Inertia fall back to the default layout.
Welcome.layout = (page: ReactNode) => <>{page}</>;

export default Welcome;
