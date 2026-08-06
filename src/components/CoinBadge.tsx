import { Coins } from 'lucide-react';

export default function CoinBadge({ amount, size = 'md' }: { amount: number; size?: 'sm' | 'md' | 'lg' }) {
  const sizes = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-sm px-2.5 py-1 gap-1.5',
    lg: 'text-lg px-4 py-2 gap-2',
  };
  const icon = { sm: 12, md: 16, lg: 22 };
  return (
    <span className={`inline-flex items-center rounded-full bg-coin/15 text-coin font-bold border border-coin/30 ${sizes[size]}`}>
      <Coins size={icon[size]} className="fill-coin/30" />
      {amount.toLocaleString()}
    </span>
  );
}
