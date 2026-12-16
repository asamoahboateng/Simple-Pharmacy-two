import type { ImgHTMLAttributes } from 'react';

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'> & {
    variant?: 'icon' | 'full';
};

export default function AppLogo({ variant = 'icon', ...img }: Props) {
    return variant === 'full' ? (
        <img src="/images/logo.webp" alt="Kalourmade Pharm" width={720} height={225} {...img} />
    ) : (
        <img src="/images/logo-icon.webp" alt="" width={128} height={128} {...img} />
    );
}
