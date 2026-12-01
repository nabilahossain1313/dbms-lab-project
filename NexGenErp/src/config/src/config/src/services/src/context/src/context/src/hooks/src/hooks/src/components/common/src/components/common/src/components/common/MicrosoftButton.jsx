export default function MicrosoftButton({ onClick, label = 'Continue with Microsoft', disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="w-full flex items-center justify-center gap-3 border border-gray-300
        rounded-lg py-2.5 font-medium text-gray-700 hover:bg-gray-50
        disabled:opacity-50 disabled:cursor-not-allowed transition"
    >
      <svg width="20" height="20" viewBox="0 0 23 23">
        <path fill="#f35325" d="M1 1h10v10H1z" />
        <path fill="#81bc06" d="M12 1h10v10H12z" />
        <path fill="#05a6f0" d="M1 12h10v10H1z" />
        <path fill="#ffba08" d="M12 12h10v10H12z" />
      </svg>
      {label}
    </button>
  );
}