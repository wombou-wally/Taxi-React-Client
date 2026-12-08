import { useEffect, useState } from "react";
import { searchAddress } from "../lib/maps";
import type { Place } from "../lib/maps";

type AddressInputProps = {
  id: string;
  label: string;
  onSelect: (place: Place | null) => void;
};

function AddressInput({ id, label, onSelect }: AddressInputProps) {
  const [text, setText] = useState("");
  const [suggestions, setSuggestions] = useState<Place[]>([]);
  const [selected, setSelected] = useState<Place | null>(null);

  useEffect(() => {
    // The text matches the place the user just clicked: nothing to search.
    if (selected !== null && text === selected.label) {
      return;
    }

    let active = true;

    const timer = setTimeout(async () => {
      // Empty input: clear the list and skip the Mapbox call.
      if (text.trim() === "") {
        if (active) {
          setSuggestions([]);
        }
        return;
      }

      try {
        const results = await searchAddress(text);
        if (active) {
          setSuggestions(results);
        }
      } catch (err) {
        console.error(err);
        if (active) {
          setSuggestions([]);
        }
      }
    }, 300);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [text, selected]);

  function handleChange(value: string) {
    setText(value);
    setSelected(null);
    onSelect(null);
  }

  function choose(place: Place) {
    setSelected(place);
    setText(place.label);
    setSuggestions([]);
    onSelect(place);
  }

  return (
    <div className="field address-field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="text"
        autoComplete="off"
        placeholder="Start typing an address"
        value={text}
        onChange={(e) => handleChange(e.target.value)}
      />
      {suggestions.length > 0 && (
        <ul className="suggestions">
          {suggestions.map((place) => (
            <li key={place.id}>
              <button
                type="button"
                className="suggestion-button"
                onClick={() => choose(place)}
              >
                {place.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default AddressInput;
