import { Link } from 'react-router-dom';

export default function Logo({ size = 'md', to = '/' }) {
  const sizes = { sm: 'h-10', md: 'h-14', lg: 'h-20' };
  return (
    <Link
      to={to}
      aria-label="NexGen home"
      className={`inline-flex items-center ${sizes[size] || sizes.md}`}
    >
      <img src="/nexgen-logo.png" alt="NexGen" className="h-full w-auto object-contain" />
    </Link>
  );
}