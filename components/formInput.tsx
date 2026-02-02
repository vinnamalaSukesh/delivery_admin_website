import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { IconDefinition } from "@fortawesome/fontawesome-svg-core";

export const FormInput = ({ label, icon: Icon, type = "text", placeholder, value, onChange, required = true, name, disabled = false }:
{
label: string;
icon: IconDefinition;
type?: string;
placeholder?: string;
value: string | number;
onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
required?: boolean;
name: string;
disabled?: boolean;
}
) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
      {label}
    </label>
    <div className="relative">
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <FontAwesomeIcon icon={Icon} className="text-gray-400" />
      </div>
      <input
        type={type}
        required={required}
        value={value}
        onChange={onChange}
        name={name}
        disabled={disabled}
        className="w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-brand-600 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all outline-none"
        placeholder={placeholder}
      />
    </div>
  </div>
);