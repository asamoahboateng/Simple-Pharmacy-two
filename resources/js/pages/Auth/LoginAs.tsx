import { Form, Head } from '@inertiajs/react';
import { useEffect, useState, type ReactNode } from 'react';
import SubmitButton from '@/components/SubmitButton';
import TextField from '@/components/TextField';
import AuthLayout from '@/Layouts/AuthLayout';

type Match = {
    email: string;
    name: string | null;
};

const LoginAs = () => {
    const [email, setEmail] = useState('');
    const [match, setMatch] = useState<Match | null>(null);

    const query = email.trim();
    const current = match?.email === query ? match : null;

    useEffect(() => {
        if (!/^\S+@\S+\.\S+$/.test(query)) return;

        const request = new AbortController();
        const timer = setTimeout(async () => {
            try {
                const response = await fetch(`/loginas/account?email=${encodeURIComponent(query)}`, {
                    headers: { Accept: 'application/json' },
                    signal: request.signal,
                });
                if (!response.ok) return;

                const { name } = (await response.json()) as { name: string | null };
                setMatch({ email: query, name });
            } catch {
                // The name is only a hint; submitting still reports any problem.
            }
        }, 250);

        return () => {
            clearTimeout(timer);
            request.abort();
        };
    }, [query]);

    return (
        <>
            <Head title="Log in as" />

            <Form action="/loginas" method="post" className="flex flex-col gap-5">
                {({ errors, processing }) => (
                    <>
                        <div className="flex flex-col gap-1.5">
                            <TextField
                                label="Email"
                                name="email"
                                type="email"
                                placeholder="admin@mail.com"
                                autoComplete="off"
                                autoFocus
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                error={errors.email}
                            />
                            <p role="status" className="min-h-5 text-sm text-graphite/60">
                                {current &&
                                    (current.name ? (
                                        <span className="font-medium text-action">{current.name}</span>
                                    ) : (
                                        'No account uses this email yet'
                                    ))}
                            </p>
                        </div>

                        <SubmitButton processing={processing} processingLabel="Logging in…">
                            {current?.name ? `Log in as ${current.name}` : 'Log in'}
                        </SubmitButton>
                    </>
                )}
            </Form>
        </>
    );
};

LoginAs.layout = (page: ReactNode) => (
    <AuthLayout
        guestOnly
        title="Log in as"
        description="Development only. Enter an email to sign in as that user."
        switchTo={{ prompt: 'Have a password?', label: 'Sign in', href: '/login' }}
    >
        {page}
    </AuthLayout>
);

export default LoginAs;
