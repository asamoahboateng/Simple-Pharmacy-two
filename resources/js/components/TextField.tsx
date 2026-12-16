import { useId, useState, type InputHTMLAttributes } from 'react';

type Props = InputHTMLAttributes<HTMLInputElement> & {
    label: string;
    name: string;
    error?: string;
};

export default function TextField({ label, name, error, type = 'text', ...input }: Props) {
    const id = useId();
    const [revealed, setRevealed] = useState(false);
    const isPassword = type === 'password';

    return (
        <div className="flex flex-col gap-1.5">
            <label htmlFor={id} className="text-sm font-medium">
                {label}
            </label>

            <div className="relative">
                <input
                    id={id}
                    name={name}
                    type={isPassword && revealed ? 'text' : type}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? `${id}-error` : undefined}
                    className={`h-8 w-full rounded-sm bg-paper px-3 text-sm ring-1 transition-shadow outline-none placeholder:text-graphite/35 focus:bg-white focus:ring-2 ${
                        isPassword ? 'pr-16' : ''
                    } ${error ? 'ring-alert focus:ring-alert' : 'ring-graphite/10 focus:ring-action'}`}
                    {...input}
                />

                {isPassword && (
                    <button
                        type="button"
                        onClick={() => setRevealed(!revealed)}
                        aria-pressed={revealed}
                        aria-controls={id}
                        className="absolute top-1/2 right-2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-medium text-graphite/60 hover:bg-graphite/5 hover:text-graphite focus-visible:outline-2 focus-visible:outline-action"
                    >
                        {revealed ? 'Hide' : 'Show'}
                    </button>
                )}
            </div>

            {error && (
                <p id={`${id}-error`} className="text-xs text-alert">
                    {error}
                </p>
            )}
        </div>
    );
}
