import { asset } from '@/app/_landing/asset-version';

export function Brand({ small = false, href = '/' }: { small?: boolean; href?: string }) {
  return (
    <a className={small ? 'brand small' : 'brand'} href={href} aria-label="SuperMe">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="brand-image" src={asset('/img/logo.png')} alt="SuperMe" width={59} height={65} />
    </a>
  );
}
