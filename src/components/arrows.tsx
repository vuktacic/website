export function ExternalIcon({ size = 16, className = "" }: { size?: number; className?: string }) {
    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} className={`inline shrink-0 ${className}`}>
            <path fill="currentColor" d="M19 19H5V5h7V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7h-2v7ZM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7Z" />
        </svg>
    );
}

export function ArrowIcon({ size = 16, className = "" }: { size?: number; className?: string }) {
    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} className={`inline shrink-0 ${className}`}>
            <path fill="currentColor" d="M4 11v2h12.17l-5.58 5.59L12 20l8-8-8-8-1.41 1.41L16.17 11H4Z" />
        </svg>
    );
}
