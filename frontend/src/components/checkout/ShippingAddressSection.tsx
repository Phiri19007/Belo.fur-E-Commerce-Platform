
import { MapPin, Pencil } from "lucide-react";

export interface ShippingFormData {
  name: string;
  email: string;
  phone: string;
  location: string;
  address2: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}

interface Props {
  isEditing: boolean;
  onEditAddress: () => void;

  formData: ShippingFormData;

  onChange: (field: string, value: string) => void;

  errors?: Partial<Record<keyof ShippingFormData, string>>;
}

function ShippingAddressSection({
  isEditing,
  onEditAddress,
  formData,
  onChange,
  errors = {},
}: Props) {

  const inputClass = (field: keyof ShippingFormData) => `
    w-full border rounded-lg px-4 py-3 text-sm outline-none
    transition-colors
    ${errors[field]
      ? "border-rose-500 focus:ring-2 focus:ring-rose-100"
      : "border-slate-200 focus:border-slate-900"}
  `;

  const renderField = (
    field: keyof ShippingFormData,
    label: string,
    placeholder: string,
    required = false,
    type = "text"
  ) => (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold text-slate-700">
        {label}

        {required && (
          <span className="text-rose-500 ml-1">*</span>
        )}
      </label>

      <input
        type={type}
        value={formData[field]}
        disabled={!isEditing}
        placeholder={placeholder}
        onChange={(e) => onChange(field, e.target.value)}
        className={inputClass(field)}
      />

      {errors[field] && (
        <p className="text-xs text-rose-500">
          {errors[field]}
        </p>
      )}
    </div>
  );

  return (
    <section className="space-y-5">

      <div className="flex items-center justify-between">

        <div>
          <h2 className="text-base font-bold text-slate-900">
            Shipping Information
          </h2>

          <p className="text-xs text-slate-500 mt-1">
            Where should we deliver your order?
          </p>
        </div>

        {!isEditing && (
          <button
            type="button"
            onClick={onEditAddress}
            className="flex items-center gap-2 text-xs font-semibold text-slate-700 hover:text-black"
          >
            <Pencil className="w-3.5 h-3.5" />
            Edit
          </button>
        )}

      </div>

      <div className="border border-slate-200 rounded-xl p-5 space-y-5">

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

          {renderField(
            "name",
            "Full Name",
            "Enter your full name",
            true
          )}

          {renderField(
            "email",
            "Email Address",
            "example@email.com",
            true,
            "email"
          )}

          {renderField(
            "phone",
            "Phone Number",
            "+265 991 234 567",
            true,
            "tel"
          )}

          {renderField(
            "country",
            "Country",
            "Malawi",
            true
          )}

        </div>

        <div className="border-t border-slate-100 pt-5 space-y-4">

          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-slate-500" />

            <h3 className="text-sm font-bold">
              Delivery Address
            </h3>
          </div>

          {renderField(
            "location",
            "Street / Area Address",
            "e.g. Area 47, Sector 1",
            true
          )}

          {renderField(
            "address2",
            "Address Line 2",
            "Apartment, house number (optional)"
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

            {renderField(
              "city",
              "City",
              "e.g. Lilongwe",
              true
            )}

            {renderField(
              "state",
              "State / Region",
              "e.g. Central Region"
            )}

            {renderField(
              "zip",
              "Postal Code",
              "Postal code (optional)"
            )}

          </div>

        </div>

      </div>

    </section>
  );
}

export default ShippingAddressSection;
