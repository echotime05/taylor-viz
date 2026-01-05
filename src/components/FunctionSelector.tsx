import React, { useState, useMemo } from 'react';
import { FUNCTION_CATEGORIES } from '../utils/types';
import { functionRegistry } from '../utils/functions';
import { ChevronDown, Search, Calculator } from 'lucide-react';
import { cn } from '../lib/utils';

interface FunctionSelectorProps {
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onSelectCustom: () => void;
  className?: string;
}

export const FunctionSelector: React.FC<FunctionSelectorProps> = ({
  selectedId,
  onSelect,
  onSelectCustom,
  className
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');

  const categories = useMemo(() => {
    return functionRegistry.listCategories();
  }, []);

  const filteredCategories = useMemo(() => {
    if (!search.trim()) return categories;

    const searchLower = search.toLowerCase();
    return categories
      .map(cat => ({
        ...cat,
        functions: cat.functions.filter(fn =>
          fn.name.toLowerCase().includes(searchLower) ||
          fn.displayName.toLowerCase().includes(searchLower) ||
          fn.expression.toLowerCase().includes(searchLower)
        )
      }))
      .filter(cat => cat.functions.length > 0);
  }, [categories, search]);

  const selectedFunction = selectedId ? functionRegistry.get(selectedId) : undefined;

  return (
    <div className={cn("relative", className)}>
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "w-full flex items-center justify-between gap-2 px-3 py-2",
          "rounded border border-gray-800 bg-gray-900",
          "text-left hover:border-gray-700 transition-colors"
        )}
      >
        <div className="flex items-center gap-2 min-w-0">
          <Calculator size={16} className="text-gray-500 flex-shrink-0" />
          <span className="text-sm text-gray-200 truncate">
            {selectedFunction && 'displayName' in selectedFunction ? selectedFunction.displayName : 'Select function...'}
          </span>
        </div>
        <ChevronDown
          size={16}
          className={cn(
            "text-gray-500 flex-shrink-0 transition-transform",
            isOpen && "rotate-180"
          )}
        />
      </button>

      {/* Dropdown */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />

          {/* Panel */}
          <div className="absolute z-50 mt-1 w-full min-w-[280px] max-h-[400px] overflow-y-auto">
            <div className="bg-gray-900 border border-gray-800 rounded-lg shadow-xl overflow-hidden">
              {/* Search */}
              <div className="p-2 border-b border-gray-800">
                <div className="relative">
                  <Search size={14} className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input
                    type="text"
                    placeholder="Search functions..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-7 pr-2 py-1.5 text-sm bg-gray-950 border border-gray-800 rounded text-gray-200 placeholder-gray-600 focus:outline-none focus:border-gray-700"
                  />
                </div>
              </div>

              {/* Function List */}
              <div className="p-2">
                {/* Custom Function Option */}
                <button
                  onClick={() => {
                    onSelectCustom();
                    setIsOpen(false);
                  }}
                  className={cn(
                    "w-full flex items-center gap-2 px-3 py-2 rounded",
                    "text-sm text-gray-300 hover:bg-gray-800 transition-colors",
                    !selectedId && "bg-gray-800"
                  )}
                >
                  <span className="text-xs font-mono text-accent">f(x)=</span>
                  <span>Custom expression...</span>
                </button>

                {/* Divider */}
                <div className="my-2 border-t border-gray-800" />

                {/* Categories */}
                {filteredCategories.map(({ category, functions }) => (
                  <div key={category} className="mb-2">
                    <div className="px-2 py-1 text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {FUNCTION_CATEGORIES[category as keyof typeof FUNCTION_CATEGORIES]}
                    </div>
                    {functions.map(fn => (
                      <button
                        key={fn.id}
                        onClick={() => {
                          onSelect(fn.id);
                          setIsOpen(false);
                        }}
                        className={cn(
                          "w-full flex items-center justify-between gap-2 px-3 py-2 rounded",
                          "text-sm transition-colors",
                          selectedId === fn.id
                            ? "bg-gray-800 text-white"
                            : "text-gray-300 hover:bg-gray-800"
                        )}
                      >
                        <span>{fn.displayName}</span>
                        <span className="text-xs text-gray-600 font-mono">
                          {fn.expression}
                        </span>
                      </button>
                    ))}
                  </div>
                ))}

                {filteredCategories.every(cat => cat.functions.length === 0) && search && (
                  <div className="px-3 py-4 text-center text-sm text-gray-500">
                    No functions found
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
