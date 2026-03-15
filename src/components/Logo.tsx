interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
}

const COLORS = ['#4285f4', '#ea4335', '#fbbc05', '#4285f4', '#34a853', '#ea4335'];

export default function Logo({ size = 'lg' }: LogoProps) {
  const text = 'Search';
  const prefix = 'Product';

  const sizeClasses = {
    sm: 'text-2xl',
    md: 'text-4xl',
    lg: 'text-7xl',
  };

  return (
    <div className={`font-display font-extrabold select-none leading-none ${sizeClasses[size]}`}>
      <span className="text-google-text-secondary text-[0.5em] font-sans font-normal tracking-wider uppercase mr-1">
        {prefix}
      </span>
      {text.split('').map((char, i) => (
        <span key={i} style={{ color: COLORS[i % COLORS.length] }}>
          {char}
        </span>
      ))}
    </div>
  );
}
