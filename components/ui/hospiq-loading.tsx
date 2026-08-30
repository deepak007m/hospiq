// Shared branded loading screen for HOSPIQ — used on all protected pages
// while Supabase session + profile are being resolved

interface HospiqLoadingProps {
    message?: string;
}

export function HospiqLoading({ message = 'Loading your workspace...' }: HospiqLoadingProps) {
    return (
        <div
            className="min-h-screen flex flex-col items-center justify-center"
            style={{ background: '#FBF7F2' }}
        >
            {/* HOSPIQ wordmark */}
            <span
                className="text-3xl font-bold mb-6 tracking-tight"
                style={{ fontFamily: 'Playfair Display, serif', color: '#5C1A1A' }}
            >
                HOSPIQ
            </span>

            {/* Animated dot trio */}
            <div className="flex items-center gap-2 mb-4">
                {[0, 1, 2].map((i) => (
                    <span
                        key={i}
                        className="inline-block w-2.5 h-2.5 rounded-full"
                        style={{
                            background: '#5C1A1A',
                            opacity: 0.7,
                            animation: `hospiq-bounce 1.2s ${i * 0.2}s ease-in-out infinite`,
                        }}
                    />
                ))}
            </div>

            <p className="text-sm font-medium" style={{ color: '#9A7A50' }}>
                {message}
            </p>

            <style>{`
                @keyframes hospiq-bounce {
                    0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
                    40% { transform: translateY(-8px); opacity: 1; }
                }
            `}</style>
        </div>
    );
}
