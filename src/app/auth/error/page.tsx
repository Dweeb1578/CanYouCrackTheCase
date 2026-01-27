import Link from 'next/link';

export default function AuthErrorPage() {
    return (
        <main className="min-h-screen flex items-center justify-center p-8 bg-cream">
            <div className="card-container max-w-md p-8 text-center">
                <h1 className="text-lg gold-text mb-4">Authentication Error</h1>
                <p className="text-xs text-muted mb-6">
                    There was a problem signing you in. Please try again.
                </p>
                <Link href="/" className="retro-btn retro-btn-primary">
                    Back to Home
                </Link>
            </div>
        </main>
    );
}
