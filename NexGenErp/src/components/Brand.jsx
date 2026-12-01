import { Link } from 'react-router-dom';

export default function Brand({ className = '' }) {
  return (
    <Link to="/" aria-label="NexGen home" className={`inline-flex ${className}`}>
      <img src="/nexgen-logo.png" alt="NexGen" className="h-full w-full object-contain" />
    </Link>
  );
}
