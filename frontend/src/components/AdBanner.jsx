/**
 * Reusable ad slot for ShopMart.
 * Use image + href for custom ads, or leave empty for placeholder / AdSense slot.
 * Sizes: banner (full width), leaderboard (728x90), sidebar (300x250), rectangle (336x280)
 */
export default function AdBanner({
  variant = 'banner',
  image,
  href,
  alt = 'Ad',
  label = 'Sponsored',
  className = '',
  slotId,
}) {
  const sizeClasses = {
    banner: 'w-full aspect-[970/250] max-h-48',
    leaderboard: 'w-full max-w-[728px] h-[90px] mx-auto',
    sidebar: 'w-full aspect-[300/250] max-w-[300px]',
    rectangle: 'w-full aspect-[336/280] max-w-[336px]',
  };
  const base =
    'relative flex items-center justify-center bg-slate-100 border border-slate-200 rounded-xl overflow-hidden text-slate-400';

  const content = image ? (
    <img src={image} alt={alt} className="w-full h-full object-cover" />
  ) : (
    <span className="text-sm font-medium">Your ad here</span>
  );

  const box = (
    <div className={`${base} ${sizeClasses[variant] ?? sizeClasses.banner} ${className}`}>
      {content}
      <span className="absolute top-1.5 right-1.5 text-[10px] uppercase tracking-wider text-slate-400 bg-white/90 px-1.5 py-0.5 rounded">
        {label}
      </span>
    </div>
  );

  return (
    <div className="relative">
      {slotId && <div id={slotId} className="ad-slot" data-ad-slot={slotId} />}
      {href ? (
        <a href={href} target="_blank" rel="noopener noreferrer sponsored" className="block">
          {box}
        </a>
      ) : (
        box
      )}
    </div>
  );
}
