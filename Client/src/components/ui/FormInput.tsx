interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  colSpan?: boolean;
  icon?: React.ReactNode;
}

export default function FormInput({ label, colSpan, icon, className = '', ...props }: FormInputProps) {
  return (
    <div className={colSpan ? 'col-span-2' : ''}>
      <label className="block text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-1">
        {label}
      </label>
      <div className="relative">
        <input
          className={`bg-surface-container-highest/50 border-none border-b-2 border-outline-variant/20 focus:border-on-tertiary-container focus:ring-0 transition-colors w-full p-4 rounded-lg font-medium text-sm outline-none ${className}`}
          {...props}
        />
        {icon && (
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant opacity-40">
            {icon}
          </span>
        )}
      </div>
    </div>
  );
}
