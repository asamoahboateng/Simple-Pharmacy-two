import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> & {
    processing: boolean;
    processingLabel: string;
    children: ReactNode;
};

export default function SubmitButton({
    processing,
    processingLabel,
    children,
    disabled,
    className = '',
    ...button
}: Props) {
    return (
        <button
            type="submit"
            disabled={processing || disabled}
            aria-busy={processing}
            className={`h-8 rounded-full bg-action text-sm font-medium text-white transition hover:bg-action-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action active:scale-[.98] disabled:opacity-60 ${className}`}
            {...button}
        >
            {processing ? processingLabel : children}
        </button>
    );
}
