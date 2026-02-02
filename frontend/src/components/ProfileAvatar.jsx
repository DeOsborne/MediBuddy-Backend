/**
 * Profile Avatar Component
 * 
 * User avatar with greeting and optional status.
 */
export function ProfileAvatar({
    name,
    avatar,
    size = 'md', // 'sm' | 'md' | 'lg'
    showGreeting = false,
    onClick,
    className = ''
}) {
    const sizeClasses = {
        sm: 'w-8 h-8 text-sm',
        md: 'w-12 h-12 text-lg',
        lg: 'w-16 h-16 text-xl'
    };

    const initials = name
        ?.split(' ')
        .map(n => n.charAt(0))
        .join('')
        .slice(0, 2)
        .toUpperCase() || '?';

    return (
        <div
            className={`flex items-center gap-3 ${onClick ? 'cursor-pointer' : ''} ${className}`}
            onClick={onClick}
        >
            <div
                className={`${sizeClasses[size]} rounded-full bg-gradient-to-br from-mint-400 to-teal-500 flex items-center justify-center overflow-hidden shadow-md`}
            >
                {avatar ? (
                    <img src={avatar} alt={name} className="w-full h-full object-cover" />
                ) : (
                    <span className="font-medium text-white">{initials}</span>
                )}
            </div>
            {showGreeting && name && (
                <div>
                    <p className="text-sm text-slate-500">Welcome,</p>
                    <p className="font-medium text-slate-900">{name}</p>
                </div>
            )}
        </div>
    );
}

/**
 * Profile Switcher for Caregivers
 */
export function ProfileSwitcher({
    profiles = [],
    activeProfile,
    onProfileSelect,
    className = ''
}) {
    if (profiles.length <= 1) return null;

    return (
        <div className={`flex items-center gap-2 ${className}`}>
            {profiles.map((profile) => (
                <button
                    key={profile.id}
                    onClick={() => onProfileSelect?.(profile)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl transition-colors ${activeProfile?.id === profile.id
                            ? 'bg-mint-100 text-mint-700'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                >
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-mint-400 to-teal-500 flex items-center justify-center overflow-hidden">
                        {profile.avatar ? (
                            <img src={profile.avatar} alt={profile.name} className="w-full h-full object-cover" />
                        ) : (
                            <span className="text-xs font-medium text-white">
                                {profile.name?.charAt(0) || '?'}
                            </span>
                        )}
                    </div>
                    <span className="text-sm font-medium">{profile.name}</span>
                </button>
            ))}
        </div>
    );
}

export default ProfileAvatar;
