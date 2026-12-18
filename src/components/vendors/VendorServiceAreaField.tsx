import { Globe, MapPin } from "lucide-react";

export const SERVICE_AREA_PAN_INDIA = "1";
export const SERVICE_AREA_LOCAL = "2";

type ServiceAreaErrors = {
  service_area?: string;
  pin_code?: string;
  local_address?: string;
};

type VendorServiceAreaFieldProps = {
  serviceArea: string;
  pinCode: string;
  localAddress: string;
  errors?: ServiceAreaErrors;
  disabled?: boolean;
  onServiceAreaChange: (value: string) => void;
  onPinCodeChange: (value: string) => void;
  onLocalAddressChange: (value: string) => void;
};

/**
 * Validates conditional pin_code and local_address requirements when Local Area is selected.
 */
export function validateServiceAreaFields(values: {
  service_area: string;
  pin_code: string;
  local_address: string;
}): Record<string, string> {
  const errors: Record<string, string> = {};

  if (values.service_area === SERVICE_AREA_LOCAL) {
    if (!values.pin_code.trim()) {
      errors.pin_code = "Pin code is required for local area.";
    }
    if (!values.local_address.trim()) {
      errors.local_address = "Local address is required for local area.";
    }
  }

  return errors;
}

export default function VendorServiceAreaField({
  serviceArea,
  pinCode,
  localAddress,
  errors = {},
  disabled = false,
  onServiceAreaChange,
  onPinCodeChange,
  onLocalAddressChange,
}: VendorServiceAreaFieldProps) {
  const isLocalArea = serviceArea === SERVICE_AREA_LOCAL;

  const options = [
    {
      value: SERVICE_AREA_PAN_INDIA,
      label: "Pan India",
      description: "Serve customers across all locations in India",
      icon: Globe,
    },
    {
      value: SERVICE_AREA_LOCAL,
      label: "Local Area",
      description: "Serve a specific pin code and local address",
      icon: MapPin,
    },
  ];

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/50 p-4 md:col-span-2">
      <div>
        <label className="block text-sm font-medium text-slate-700">
          Service Area <span className="text-red-500">*</span>
        </label>
        <p className="mt-0.5 text-xs text-slate-500">
          Choose whether this vendor serves Pan India or a specific local area.
        </p>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {options.map((opt) => {
            const Icon = opt.icon;
            const selected = serviceArea === opt.value;

            return (
              <label
                key={opt.value}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition ${
                  selected
                    ? "border-blue-500 bg-blue-50/60 ring-2 ring-blue-100"
                    : "border-slate-200 bg-white hover:border-blue-300"
                } ${disabled ? "cursor-not-allowed opacity-60" : ""}`}
              >
                <input
                  type="radio"
                  name="service_area"
                  value={opt.value}
                  checked={selected}
                  disabled={disabled}
                  onChange={() => onServiceAreaChange(opt.value)}
                  className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500"
                />
                <span className="flex min-w-0 flex-1 items-start gap-2.5">
                  <Icon
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      selected ? "text-blue-600" : "text-slate-400"
                    }`}
                  />
                  <span>
                    <span className="block text-sm font-semibold text-slate-800">
                      {opt.label}
                    </span>
                    <span className="block text-xs text-slate-500">
                      {opt.description}
                    </span>
                  </span>
                </span>
              </label>
            );
          })}
        </div>

        {errors.service_area && (
          <p className="mt-1.5 text-xs text-red-500">{errors.service_area}</p>
        )}
      </div>

      {isLocalArea && (
        <div className="grid gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="pin_code"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Pin Code <span className="text-red-500">*</span>
            </label>
            <input
              id="pin_code"
              type="text"
              value={pinCode}
              disabled={disabled}
              onChange={(e) => onPinCodeChange(e.target.value)}
              placeholder="e.g. 201306, 110001"
              className={`h-11 w-full rounded-xl border bg-white px-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 ${
                errors.pin_code
                  ? "border-red-400 ring-2 ring-red-100"
                  : "border-slate-200"
              }`}
            />
            {errors.pin_code && (
              <p className="mt-1 text-xs text-red-500">{errors.pin_code}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="local_address"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Local Address <span className="text-red-500">*</span>
            </label>
            <input
              id="local_address"
              type="text"
              value={localAddress}
              disabled={disabled}
              onChange={(e) => onLocalAddressChange(e.target.value)}
              placeholder="e.g. Sector 16B, Greater Noida West"
              className={`h-11 w-full rounded-xl border bg-white px-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 ${
                errors.local_address
                  ? "border-red-400 ring-2 ring-red-100"
                  : "border-slate-200"
              }`}
            />
            {errors.local_address && (
              <p className="mt-1 text-xs text-red-500">
                {errors.local_address}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
