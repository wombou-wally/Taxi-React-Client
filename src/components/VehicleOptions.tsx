import { formatMoney } from "../lib/format";
import type { EstimateOption } from "../lib/types";

type VehicleOptionsProps = {
  options: EstimateOption[];
  selectedId: number | null;
  onSelect: (vehicleTypeId: number) => void;
};

function VehicleOptions({ options, selectedId, onSelect }: VehicleOptionsProps) {
  if (options.length === 0) {
    return <p className="route-hint">No vehicles are available right now.</p>;
  }

  return (
    <div className="vehicle-options" role="radiogroup" aria-label="Vehicle type">
      {options.map((option) => {
        const isSelected = option.vehicleTypeId === selectedId;

        return (
          <button
            key={option.vehicleTypeId}
            type="button"
            role="radio"
            aria-checked={isSelected}
            className={isSelected ? "vehicle-option selected" : "vehicle-option"}
            onClick={() => onSelect(option.vehicleTypeId)}
          >
            <span className="vehicle-option-info">
              <span className="vehicle-option-name">{option.name}</span>
              <span className="vehicle-option-seats">
                {option.seats} {option.seats === 1 ? "seat" : "seats"}
              </span>
            </span>
            <span className="vehicle-option-fare">{formatMoney(option.estimatedFare)}</span>
          </button>
        );
      })}
    </div>
  );
}

export default VehicleOptions;
