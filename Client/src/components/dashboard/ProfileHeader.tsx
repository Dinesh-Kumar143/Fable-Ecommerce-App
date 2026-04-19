import Badge from '../ui/Badge';

interface ProfileHeaderProps {
  name: string;
  membership: string;
  since: string;
  location: string;
  onEditProfile?: () => void;
}

export default function ProfileHeader({ name, membership, since, location, onEditProfile }: ProfileHeaderProps) {
  return (
    <section className="mb-10 md:mb-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div className="flex items-center gap-5 md:gap-8">
          <div className="relative shrink-0">
            <div className="w-20 h-20 md:w-32 md:h-32 rounded-full bg-on-tertiary-container flex items-center justify-center border-4 border-surface-container-highest">
              <span className="text-white text-2xl md:text-4xl font-headline font-extrabold">
                {name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="absolute -bottom-2 -right-2 bg-on-tertiary-container text-white px-2 md:px-3 py-1 rounded-full text-[9px] md:text-[10px] font-bold tracking-widest uppercase">
              {membership}
            </div>
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-2">
              <h1 className="text-2xl md:text-4xl font-headline font-extrabold tracking-tighter text-primary">{name}</h1>
              <Badge variant="primary">Fable Member</Badge>
            </div>
            <p className="text-on-surface-variant text-sm font-medium">Since {since} · {location}</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button
            onClick={onEditProfile}
            className="px-4 md:px-6 py-2.5 md:py-3 bg-primary text-on-primary rounded-lg font-bold text-sm hover:opacity-90 transition-all active:scale-95"
          >
            Edit Profile
          </button>
          <button className="px-4 md:px-6 py-2.5 md:py-3 bg-surface-container-highest text-on-surface rounded-lg font-bold text-sm hover:bg-surface-dim transition-all active:scale-95">
            Share
          </button>
        </div>
      </div>
    </section>
  );
}
