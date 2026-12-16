import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

export default function Layout({ children }: { children: ReactNode }) {
    return (
        <>
            <header>
                <Link href="/">Home</Link>
            </header>
            <article>{children}</article>
        </>
    );
}
