export default function Button({ children, loading, variant = 'primary', className = '', ...rest }) {
  const variants = {
    primary: 'bg-indigo-600 text-white hover:bg-indigo-700',
    secondary: 'bg-gray-200 text-gray-800 hover:bg-gray-300',
    danger: 'bg-red-600 text-white hover:bg-red-700',
  };
  return (
    <button
      className={`w-full py-2.5 rounded-lg font-semibold transition disabled:opacity-60
        disabled:cursor-not-allowed ${variants[variant]} ${className}`}
      disabled={loading}
      {...rest}
    >
      {loading ? 'Please wait...' : children}
    </button>
  );
}