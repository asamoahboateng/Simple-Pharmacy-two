export default function StatusBadge({ deleted }: { deleted: boolean }) {
    return (
        <span
            className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                deleted ? 'bg-graphite/8 text-graphite/70' : 'bg-emerald-100 text-emerald-800'
            }`}
        >
            {deleted ? 'Deleted' : 'Active'}
        </span>
    );
}
