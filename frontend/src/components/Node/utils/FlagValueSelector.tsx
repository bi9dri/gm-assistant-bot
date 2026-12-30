import { useId, useMemo } from "react";

import { collectFlagValueSuggestions } from "./flagValueSuggestions";
import { useTemplateResources } from "./useTemplateResources";

interface FlagValueSelectorProps {
  nodeId: string;
  flagKey: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export function FlagValueSelector({
  nodeId,
  flagKey,
  value,
  onChange,
  placeholder,
  disabled,
  className,
}: FlagValueSelectorProps) {
  const resources = useTemplateResources(nodeId);
  const listId = useId();

  const suggestions = useMemo(
    () => collectFlagValueSuggestions(resources.gameFlags, flagKey),
    [resources.gameFlags, flagKey],
  );

  return (
    <>
      <input
        type="text"
        list={suggestions.length > 0 ? listId : undefined}
        className={`nodrag input input-bordered input-sm w-full ${className ?? ""}`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
      />
      {suggestions.length > 0 && (
        <datalist id={listId}>
          {suggestions.map((suggestion) => (
            <option key={suggestion} value={suggestion} />
          ))}
        </datalist>
      )}
    </>
  );
}
