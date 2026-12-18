import { Form, Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import SubmitButton from '@/components/SubmitButton';
import TextField from '@/components/TextField';
import AuthLayout from '@/Layouts/AuthLayout';

const Register = () => (
    <>
        <Head title="Create an account" />

        <Form
            action="/register"
            method="post"
            resetOnError={['password', 'password_confirmation']}
            className="flex flex-col gap-5"
        >
            {({ errors, processing }) => (
                <>
                    <TextField
                        label="Full name"
                        name="name"
                        autoComplete="name"
                        autoFocus
                        required
                        error={errors.name}
                    />
                    <TextField
                        label="Email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        error={errors.email}
                    />
                    <TextField
                        label="Password"
                        name="password"
                        type="password"
                        autoComplete="new-password"
                        required
                        error={errors.password}
                    />
                    <TextField
                        label="Confirm password"
                        name="password_confirmation"
                        type="password"
                        autoComplete="new-password"
                        required
                        error={errors.password_confirmation}
                    />

                    <SubmitButton processing={processing} processingLabel="Creating account…" className="mt-1">
                        Create account
                    </SubmitButton>
                </>
            )}
        </Form>
    </>
);

Register.layout = (page: ReactNode) => (
    <AuthLayout
        guestOnly
        title="Create an account"
        description="Set up your staff login for the dispensary."
        switchTo={{ prompt: 'Already have an account?', label: 'Sign in', href: '/login' }}
    >
        {page}
    </AuthLayout>
);

export default Register;
