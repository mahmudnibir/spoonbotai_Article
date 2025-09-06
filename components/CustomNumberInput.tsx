import React from 'react';

interface CustomNumberInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  step?: number;
  min?: number;
  max?: number;
}

const CustomNumberInput: React.FC<CustomNumberInputProps> = ({ value, onChange, placeholder, step = 1, min, max }) => {
  const handleIncrement = () => {
    const currentValue = parseFloat(value) || 0;
    let newValue = currentValue + step;
    if (step < 1) { // Handle floating point inaccuracies
        newValue = parseFloat(newValue.toFixed(2));
    }
    if (max === undefined || newValue <= max) {
      onChange(String(newValue));
    }
  };

  const handleDecrement = () => {
    const currentValue = parseFloat(value) || 0;
    let newValue = currentValue - step;
    if (step < 1) { // Handle floating point inaccuracies
        newValue = parseFloat(newValue.toFixed(2));
    }
    if (min === undefined || newValue >= min) {
      onChange(String(newValue));
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.value === '') {
        onChange('');
        return;
      }
      
      const numValue = parseFloat(e.target.value);
      if (!isNaN(numValue)) {
        if ((min !== undefined && numValue < min) || (max !== undefined && numValue > max)) {
            return;
        }
        onChange(e.target.value);
      }
  };

  return (
    <div className="relative flex items-center w-full">
      <input
        type="number"
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        className="w-full p-2.5 bg-white border border-stone-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all pr-10 no-scrollbar"
        step={step}
        min={min}
        max={max}
      />
      <div className="absolute right-1.5 flex flex-col items-center">
        <button
          type="button"
          onClick={handleIncrement}
          className="p-0.5 text-stone-500 hover:text-emerald-600 hover:bg-stone-100 rounded-sm"
          aria-label="Increase value"
          tabIndex={-1}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" /></svg>
        </button>
        <button
          type="button"
          onClick={handleDecrement}
          className="p-0.5 text-stone-500 hover:text-emerald-600 hover:bg-stone-100 rounded-sm"
          aria-label="Decrease value"
          tabIndex={-1}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
        </button>
      </div>
    </div>
  );
};

export default CustomNumberInput;
