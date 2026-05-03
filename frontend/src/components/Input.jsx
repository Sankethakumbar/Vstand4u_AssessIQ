import React from 'react';

const Input = ({ label, type = 'text', name, value, onChange, placeholder, required = false }) => {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-slate-300 ml-1">{label}</label>
      <input
        type={type}
        name={name}
        required={required}
        value={value}
        onChange={onChange}
        className="w-full bg-[#0f172a]/50 text-white border border-slate-700 rounded-2xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all placeholder:text-slate-600"
        placeholder={placeholder}
      />
    </div>
  );
};

export default Input;
