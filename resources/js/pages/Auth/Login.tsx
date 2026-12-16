import { Form, Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import SubmitButton from '@/components/SubmitButton';
import TextField from '@/components/TextField';
import AuthLayout from '@/Layouts/AuthLayout';

type Props = {
    status?: string;
    canLoginAs: boolean;
};

const Login = ({ status, canLoginAs }: Props) => (
    <>
        <Head title="Sign in" />

        {status && (
            <p role="status" className="mb-5 rounded-xl bg-highlight px-3.5 py-2.5 text-sm text-rail">
                {status}
            </p>
        )}

        <Form action="/login" method="post" resetOnError={['password']} className="flex flex-col gap-5">
            {({ errors, processing }) => (
                <>
                    <TextField
                        label="Email"
                        name="email"
                        type="email"
                        autoComplete="username"
                        autoFocus
                        required
                        error={errors.email}
                    />
                    <TextField
                        label="Password"
                        name="password"
                        type="password"
                        autoComplete="current-password"
                        required
                        error={errors.password}
                    />

                    <label className="flex items-center gap-2.5 text-sm text-graphite/70">
                        <input type="checkbox" name="remember" value="1" className="size-4 rounded accent-action" />
                        Keep me signed in on this device
                    </label>

                    <SubmitButton processing={processing} processingLabel="Signing in…" className="mt-1">
                        Sign in
                    </SubmitButton>
                </>
            )}
        </Form>

        {canLoginAs && (
            <Link
                href="/loginas"
                className="mt-3 flex h-8 w-full items-center justify-center rounded-full text-sm font-medium text-graphite/70 ring-1 ring-graphite/15 transition hover:bg-paper hover:text-graphite focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
            >
                Log in as… (dev only)
            </Link>
        )}
    </>
);

Login.layout = (page: ReactNode) => (
    <AuthLayout
        guestOnly
        title="Sign in"
        description="Use your staff email to open the counter."
        switchTo={{ prompt: 'No account yet?', label: 'Create one', href: '/register' }}
    >
        {page}
    </AuthLayout>
);

export default Login;
