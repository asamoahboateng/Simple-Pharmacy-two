import { Link, router, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState, type ReactNode, type SVGProps } from 'react';
import AppLogo from '@/components/AppLogo';

type NavItem = {
    label: string;
    href: string;
    icon: (props: SVGProps<SVGSVGElement>) => ReactNode;
    alert?: boolean;
    // Also show in the mobile bottom bar; the sidebar always shows every item
    onBottomNav?: boolean;
    // Turns the item into a dropdown in the sidebar; the bottom bar still links to href
    children?: { label: string; href: string }[];
};

const navigation: NavItem[] = [
    { label: 'Overview', href: '/dashboard', icon: OverviewIcon, onBottomNav: true },
    { label: 'Prescriptions', href: '/prescriptions', icon: PrescriptionIcon, alert: true, onBottomNav: true },
    { label: 'Point of sale', href: '/pos', icon: RegisterIcon, onBottomNav: true },
    { label: 'Reports', href: '/reports', icon: ChartIcon },
    { label: 'Shift ledger', href: '/ledger', icon: LedgerIcon, onBottomNav: true },
    {
        label: 'Users',
        href: '/users',
        icon: UsersIcon,
        onBottomNav: true,
        children: [
            { label: 'All users', href: '/users' },
            { label: 'Add user', href: '/users/create' },
        ],
    },
];

const bottomNavigation = navigation.filter((item) => item.onBottomNav);

// Nav rows are h-11 (44px) with gap-2 (8px); the capsule moves in these steps.
const ROW = 52;
// Dropdown links are h-9 (36px) with a 4px gap above each.
const CHILD_ROW = 40;

export default function AdminLayout({ children }: { children: ReactNode }) {
    const { url, props } = usePage<{
        name: string;
        auth: {
            user: { name: string; email: string; is_admin: boolean } | null;
            initials: string;
            user_role: string[];
        };
    }>();
    const [expanded, setExpanded] = useExpandedRail();
    const [hovered, setHovered] = useState<number | null>(null);
    const search = useRef<HTMLInputElement>(null);
    const time = useClock();

    const path = url.split(/[?#]/)[0];
    const active = navigation.findIndex((item) => path === item.href || path.startsWith(`${item.href}/`));
    const marked = hovered ?? active;

    // One dropdown is open at a time, starting with the current page's
    const [openMenu, setOpenMenu] = useState<number | null>(active);
    const submenuHeight = (index: number) =>
        expanded && index === openMenu ? (navigation[index]?.children?.length ?? 0) * CHILD_ROW : 0;
    // Distance from the top of the list to a row, including any dropdown open above it
    const rowTop = (index: number) =>
        Math.max(index, 0) * ROW + (openMenu !== null && openMenu < index ? submenuHeight(openMenu) : 0);

    const toggleMenu = (index: number) => {
        // The collapsed rail has no room for a dropdown, so expand it first
        setOpenMenu(expanded && openMenu === index ? null : index);
        setExpanded(true);
    };

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            const typing = e.target instanceof HTMLElement && e.target.closest('input, textarea, [contenteditable]');

            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                search.current?.focus();
            } else if (e.key === '[' && !typing) {
                setExpanded((open) => !open);
            }
        };

        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [setExpanded]);

    const submitSearch = (e: { preventDefault: () => void }) => {
        e.preventDefault();
        const q = search.current?.value.trim();
        if (q) router.get('/search', { q });
    };

    // Page shell: background, font and text colour for the whole admin area
    return (
        <div className="min-h-screen bg-paper font-sans text-graphite">
            {/* Desktop sidebar: fixed, inset 12px from the edges so it floats, and hidden below md (768px) */}
            <aside
                className={`fixed inset-y-3 left-3 z-30 hidden flex-col rounded-[28px] bg-rail py-4 text-white/70 shadow-[0_20px_50px_-20px_rgb(15_42_74/0.55)] transition-[width] duration-300 ease-out motion-reduce:transition-none md:flex ${
                    expanded ? 'w-60' : 'w-[76px]'
                }`}
            >
                {/* Brand: full logo on a white plate when expanded (its navy lettering needs a light background), icon only when collapsed */}
                <div className="flex h-14 items-center px-4">
                    <Link
                        href="/dashboard"
                        aria-label={`${props.name} overview`}
                        className={`flex items-center justify-center overflow-hidden rounded-2xl bg-white transition-[width] duration-300 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-highlight motion-reduce:transition-none ${
                            expanded ? 'h-14 w-full px-3' : 'h-11 w-11 p-1.5'
                        }`}
                    >
                        {expanded ? (
                            <AppLogo variant="full" className="h-11 w-auto max-w-none" />
                        ) : (
                            <AppLogo className="size-full" />
                        )}
                    </Link>
                </div>

                {/* Main navigation: clearing the hover state on mouse leave sends the capsule back to the current page */}
                <nav aria-label="Main" className="relative mt-8 px-4" onMouseLeave={() => setHovered(null)}>
                    {/* Edge marker: always sits on the current page */}
                    <span
                        aria-hidden="true"
                        className={`absolute top-0 -left-px h-11 w-1 rounded-r-full bg-action transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none ${
                            active < 0 ? 'opacity-0' : 'opacity-100'
                        }`}
                        style={{ transform: `translateY(${rowTop(active)}px)` }}
                    />
                    {/* Sliding capsule: follows hover/focus and springs back to the current page */}
                    <span
                        aria-hidden="true"
                        className={`absolute inset-x-4 top-0 h-11 rounded-full transition-[transform,opacity,background-color] duration-300 ease-[cubic-bezier(.3,1.4,.5,1)] motion-reduce:transition-none ${
                            marked < 0 ? 'opacity-0' : 'opacity-100'
                        } ${marked === active ? 'bg-highlight' : 'bg-white/10'}`}
                        style={{ transform: `translateY(${rowTop(marked)}px)` }}
                    />

                    {/* Nav links: relative so they stack above the two sliding indicators */}
                    <ul className="relative flex flex-col gap-2">
                        {navigation.map((item, index) => {
                            const current = index === active;
                            const submenuId = `submenu-${index}`;
                            const row = {
                                'aria-label': expanded ? undefined : item.label,
                                onMouseEnter: () => setHovered(index),
                                onFocus: () => setHovered(index),
                                onBlur: () => setHovered(null),
                                className: `flex h-11 w-full items-center gap-3 rounded-full px-[13px] text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-highlight ${
                                    current && marked === active
                                        ? 'text-rail'
                                        : current
                                          ? 'text-white'
                                          : 'hover:text-white'
                                }`,
                            };
                            const content = (
                                <>
                                    {/* Icon, plus the pulsing alert dot for items that need attention */}
                                    <span className="relative shrink-0">
                                        <item.icon className="size-[18px]" />
                                        {item.alert && (
                                            <span className="absolute -top-1 -right-1 flex size-2">
                                                <span className="absolute inset-0 animate-ping rounded-full bg-alert/70 motion-reduce:hidden" />
                                                <span className="relative size-2 rounded-full bg-alert ring-2 ring-rail" />
                                            </span>
                                        )}
                                    </span>
                                    {/* Label: fades in when expanded and stays in the DOM so the width animation stays smooth */}
                                    <span
                                        className={`whitespace-nowrap transition-opacity duration-200 ${
                                            expanded ? 'opacity-100' : 'opacity-0'
                                        }`}
                                    >
                                        {item.label}
                                    </span>
                                </>
                            );

                            return (
                                <li key={item.href} className="group relative">
                                    {item.children ? (
                                        <button
                                            type="button"
                                            onClick={() => toggleMenu(index)}
                                            aria-expanded={expanded && openMenu === index}
                                            aria-controls={submenuId}
                                            {...row}
                                        >
                                            {content}
                                            <ChevronIcon
                                                className={`ml-auto size-4 shrink-0 transition-[transform,opacity] duration-300 motion-reduce:transition-none ${
                                                    openMenu === index ? 'rotate-180' : ''
                                                } ${expanded ? 'opacity-100' : 'opacity-0'}`}
                                            />
                                        </button>
                                    ) : (
                                        <Link href={item.href} aria-current={current ? 'page' : undefined} {...row}>
                                            {content}
                                        </Link>
                                    )}

                                    {/* Dropdown: inert while closed so its links can't be reached by keyboard */}
                                    {item.children && (
                                        <ul
                                            id={submenuId}
                                            inert={submenuHeight(index) === 0}
                                            className="overflow-hidden transition-[height] duration-300 ease-out motion-reduce:transition-none"
                                            style={{ height: submenuHeight(index) }}
                                        >
                                            {item.children.map((child) => (
                                                <li key={child.href} className="pt-1 pl-[43px]">
                                                    <Link
                                                        href={child.href}
                                                        aria-current={path === child.href ? 'page' : undefined}
                                                        className={`flex h-9 items-center rounded-full px-3 text-sm whitespace-nowrap transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-highlight ${
                                                            path === child.href ? 'font-medium text-white' : ''
                                                        }`}
                                                    >
                                                        {child.label}
                                                    </Link>
                                                </li>
                                            ))}
                                        </ul>
                                    )}

                                    {/* Tooltip: only in collapsed mode, shown on hover or keyboard focus */}
                                    {!expanded && (
                                        <span
                                            role="tooltip"
                                            className="pointer-events-none absolute top-1/2 left-full ml-4 -translate-x-1 -translate-y-1/2 rounded-lg bg-graphite px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-white opacity-0 shadow-lg transition duration-150 group-hover:translate-x-0 group-hover:opacity-100 group-has-focus-visible:translate-x-0 group-has-focus-visible:opacity-100"
                                        >
                                            {item.label}
                                        </span>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                {/* Sidebar footer: pushed to the bottom with mt-auto */}
                <div className="mt-auto flex flex-col gap-3 px-4">
                    {/* Collapse/expand toggle (also bound to the [ key) */}
                    <button
                        type="button"
                        onClick={() => setExpanded((open) => !open)}
                        aria-expanded={expanded}
                        aria-label={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
                        title="Toggle sidebar ( [ )"
                        className="flex h-11 items-center gap-3 rounded-full px-[13px] text-sm hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-highlight"
                    >
                        <CollapseIcon
                            className={`size-[18px] shrink-0 transition-transform duration-300 motion-reduce:transition-none ${
                                expanded ? '' : 'rotate-180'
                            }`}
                        />
                        <span
                            className={`whitespace-nowrap transition-opacity ${expanded ? 'opacity-100' : 'opacity-0'}`}
                        >
                            Collapse
                        </span>
                    </button>

                    {/* Log out: a POST, so it renders as a button rather than a link */}
                    <Link
                        href="/logout"
                        method="post"
                        as="button"
                        aria-label="Log out"
                        title={expanded ? undefined : 'Log out'}
                        className="flex h-11 items-center gap-3 rounded-full px-[13px] text-sm hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-highlight"
                    >
                        <LogoutIcon className="size-[18px] shrink-0" />
                        <span
                            className={`whitespace-nowrap transition-opacity ${expanded ? 'opacity-100' : 'opacity-0'}`}
                        >
                            Log out
                        </span>
                    </Link>

                    {/* Current user: avatar with an online dot, plus shift details when expanded */}
                    <div className="flex items-center gap-3 rounded-full bg-rail-soft p-1">
                        <span className="relative flex size-9 shrink-0 items-center justify-center rounded-full bg-highlight text-xs font-semibold text-rail">
                            {props.auth.initials}
                            <span className="absolute right-0 bottom-0 size-2.5 rounded-full bg-emerald-400 ring-2 ring-rail-soft" />
                        </span>
                        <span
                            className={`min-w-0 text-sm leading-tight transition-opacity ${expanded ? 'opacity-100' : 'opacity-0'}`}
                        >
                            <span className="block truncate font-medium text-white">{props.auth.user?.name}</span>
                            <span className="block truncate text-xs text-white/50">
                                {props.auth.user_role.join(', ')}
                            </span>
                        </span>
                    </div>
                </div>
            </aside>

            {/* Content column: left padding matches the sidebar width plus its gaps and animates with it */}
            <div
                className={`flex min-h-screen flex-col pb-24 transition-[padding] duration-300 ease-out motion-reduce:transition-none md:pb-0 ${
                    expanded ? 'md:pl-[264px]' : 'md:pl-[100px]'
                }`}
            >
                {/* Header: sticky with a translucent, blurred background so content scrolls under it */}
                <header className="sticky top-0 z-20 flex items-center gap-3 bg-paper/80 px-4 py-3 backdrop-blur-md md:px-6">
                    {/* Mobile logo: replaces the sidebar's logo below md */}
                    <Link
                        href="/dashboard"
                        className="size-10 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action md:hidden"
                        aria-label={`${props.name} overview`}
                    >
                        <AppLogo className="size-full" />
                    </Link>

                    {/* Search: ⌘K / Ctrl+K focuses it from anywhere */}
                    <form onSubmit={submitSearch} role="search" className="group relative min-w-0 flex-1 md:max-w-md">
                        <SearchIcon className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-graphite/40" />
                        <input
                            ref={search}
                            type="search"
                            name="q"
                            placeholder="Search medicines, patients, receipts"
                            aria-label="Search"
                            className="h-11 w-full rounded-full bg-white pr-14 pl-11 text-sm shadow-[0_1px_2px_rgb(27_34_32/0.06)] ring-1 ring-graphite/8 transition-shadow outline-none placeholder:text-graphite/40 focus:ring-2 focus:ring-rail/30"
                        />
                        <kbd className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded-md bg-paper px-1.5 py-0.5 font-sans text-[11px] text-graphite/50 group-focus-within:opacity-0 sm:block">
                            ⌘K
                        </kbd>
                    </form>

                    {/* Header actions: pushed right with ml-auto */}
                    <div className="ml-auto flex items-center gap-2">
                        {/* Counter status chip with live clock (large screens only) */}
                        <span className="hidden items-center gap-2 rounded-full bg-highlight/70 px-3 py-2 text-xs font-medium text-rail lg:flex">
                            <span className="size-1.5 rounded-full bg-emerald-500" />
                            Counter open
                            {time && <time className="text-rail/60 tabular-nums">{time}</time>}
                        </span>

                        {/* Secondary action: Receive stock (hidden on the smallest screens) */}
                        <Link
                            href="/stock/receive"
                            className="hidden h-10 items-center gap-2 rounded-full px-4 text-sm font-medium text-graphite/80 transition-colors hover:bg-white hover:text-graphite focus-visible:outline-2 focus-visible:outline-rail sm:flex"
                        >
                            <BoxIcon className="size-4" />
                            Receive stock
                        </Link>
                        {/* Primary action: New sale (icon only on mobile) */}
                        <Link
                            href="/pos/new"
                            aria-label="New sale"
                            className="flex h-10 items-center gap-2 rounded-full bg-action px-4 text-sm font-medium text-white shadow-[0_6px_16px_-6px_rgb(14_140_140/0.5)] transition active:scale-[.97] hover:bg-action-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
                        >
                            <PlusIcon className="size-4" />
                            <span className="hidden sm:inline">New sale</span>
                        </Link>
                    </div>
                </header>

                {/* Page content: each Inertia page renders here */}
                <main className="flex-1 px-4 pt-2 pb-8 md:px-6">{children}</main>
            </div>

            {/* Mobile dock: replaces the sidebar below md */}
            <nav
                aria-label="Main"
                className="fixed inset-x-3 bottom-3 z-30 flex justify-around rounded-[24px] bg-rail p-2 shadow-[0_20px_40px_-16px_rgb(15_42_74/0.55)] md:hidden"
            >
                {bottomNavigation.map((item) => (
                    <Link
                        key={item.href}
                        href={item.href}
                        aria-label={item.label}
                        aria-current={item === navigation[active] ? 'page' : undefined}
                        className={`relative flex size-12 items-center justify-center rounded-full transition-colors ${
                            item === navigation[active] ? 'bg-highlight text-rail' : 'text-white/70'
                        }`}
                    >
                        <item.icon className="size-5" />
                        {item.alert && (
                            <span className="absolute top-2.5 right-2.5 size-2 rounded-full bg-alert ring-2 ring-rail" />
                        )}
                    </Link>
                ))}
                <Link
                    href="/logout"
                    method="post"
                    as="button"
                    aria-label="Log out"
                    className="flex size-12 items-center justify-center rounded-full text-white/70"
                >
                    <LogoutIcon className="size-5" />
                </Link>
            </nav>
        </div>
    );
}

function useExpandedRail() {
    const [expanded, setExpanded] = useState(true);

    useEffect(() => {
        setExpanded(localStorage.getItem('rail') !== 'collapsed');
    }, []);

    useEffect(() => {
        localStorage.setItem('rail', expanded ? 'expanded' : 'collapsed');
    }, [expanded]);

    return [expanded, setExpanded] as const;
}

function useClock() {
    const [time, setTime] = useState<string | null>(null);

    useEffect(() => {
        const format = () => setTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        format();
        const timer = setInterval(format, 30_000);
        return () => clearInterval(timer);
    }, []);

    return time;
}

function Icon({ children, ...props }: SVGProps<SVGSVGElement>) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            {...props}
        >
            {children}
        </svg>
    );
}

function OverviewIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <Icon {...props}>
            <rect x="4" y="4" width="7" height="9" rx="2" />
            <rect x="13" y="4" width="7" height="5" rx="2" />
            <rect x="13" y="11" width="7" height="9" rx="2" />
            <rect x="4" y="15" width="7" height="5" rx="2" />
        </Icon>
    );
}

function PrescriptionIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <Icon {...props}>
            <rect x="5" y="7" width="14" height="14" rx="3" />
            <path d="M7 3h10v4H7zM12 11v6M9 14h6" />
        </Icon>
    );
}

function RegisterIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <Icon {...props}>
            <path d="M8 3h8v5H8zM5 8h14l1.5 8h-17zM3.5 16h17v4h-17zM10 12h4" />
        </Icon>
    );
}

function ChartIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <Icon {...props}>
            <path d="M6 20v-7M12 20V5M18 20v-10" />
        </Icon>
    );
}

function LedgerIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <Icon {...props}>
            <path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3" />
        </Icon>
    );
}

function CollapseIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <Icon {...props}>
            <path d="m15 6-6 6 6 6" />
        </Icon>
    );
}

function ChevronIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <Icon {...props}>
            <path d="m6 9 6 6 6-6" />
        </Icon>
    );
}

function LogoutIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <Icon {...props}>
            <path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M15 8l4 4-4 4M19 12H9" />
        </Icon>
    );
}

function SearchIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <Icon {...props}>
            <circle cx="11" cy="11" r="6.5" />
            <path d="m16 16 4 4" />
        </Icon>
    );
}

function BoxIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <Icon {...props}>
            <path d="M4 8 12 4l8 4v8l-8 4-8-4z" />
            <path d="m4 8 8 4 8-4M12 12v8" />
        </Icon>
    );
}

function PlusIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <Icon {...props} strokeWidth={2.2}>
            <path d="M12 5v14M5 12h14" />
        </Icon>
    );
}

function UsersIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <Icon {...props}>
            <circle cx="9" cy="8" r="3.5" />
            <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15.5 4.8a3.5 3.5 0 0 1 0 6.4M17.5 14.6c2.1.9 3.5 3 3.5 5.4" />
        </Icon>
    );
}
