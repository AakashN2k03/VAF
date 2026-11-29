import { useState } from "react";
import {
  X,
  UserRound,
  Phone,
  MapPin,
  CalendarDays,
  Hash,
  Users,
  Plus,
  Trash2,
  LoaderCircle,
  IdCard,
  Pencil,
} from "lucide-react";

function AddCustomerModal({
  onClose,
  onSubmit,
  loading = false,
  editingCustomer = null,
}) {
  const isEditing = Boolean(editingCustomer);

  const [formData, setFormData] = useState({
    serialNo: editingCustomer?.serialNo || "",
    name: editingCustomer?.name || "",
    phone: editingCustomer?.phone || "",
    alternatePhone: editingCustomer?.alternatePhone || "",
    address: editingCustomer?.address || "",
    aadharNumber: editingCustomer?.aadharNumber || "",
    collectionDay: editingCustomer?.collectionDay || "",
  });

  // Prefill existing guarantors when editing
  const [guarantees, setGuarantees] = useState(
    (editingCustomer?.guarantees || []).map((guarantee) => ({
      id: guarantee.id, // Preserve existing database ID
      name: guarantee.name || "",
      phone: guarantee.phone || "",
      relation: guarantee.relation || "",
      address: guarantee.address || "",
    })),
  );

  const [error, setError] = useState("");

  // Handle customer input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle Aadhaar input (digits only, maximum 12)
  const handleAadharChange = (e) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 12);

    setFormData((prev) => ({
      ...prev,
      aadharNumber: value,
    }));
  };

  // Add a new guarantor row
  const addGuarantee = () => {
    setGuarantees((prev) => [
      ...prev,
      {
        name: "",
        phone: "",
        relation: "",
        address: "",
      },
    ]);
  };

  // Update guarantor input
  const handleGuaranteeChange = (index, field, value) => {
    setGuarantees((prev) =>
      prev.map((guarantee, i) =>
        i === index ? { ...guarantee, [field]: value } : guarantee,
      ),
    );
  };

  // Remove guarantor row
  const removeGuarantee = (index) => {
    setGuarantees((prev) => prev.filter((_, i) => i !== index));
  };

  // Validate and submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (
      !formData.serialNo.trim() ||
      !formData.name.trim() ||
      !formData.phone.trim() ||
      !formData.aadharNumber.trim() ||
      !formData.collectionDay
    ) {
      setError("Please fill in all required customer fields.");
      return;
    }

    if (!/^\d{10}$/.test(formData.phone.trim())) {
      setError("Customer phone must contain exactly 10 digits.");
      return;
    }

    if (
      formData.alternatePhone &&
      !/^\d{10}$/.test(formData.alternatePhone.trim())
    ) {
      setError("Alternate phone must contain exactly 10 digits.");
      return;
    }

    if (!/^\d{12}$/.test(formData.aadharNumber)) {
      setError("Aadhaar number must contain exactly 12 digits.");
      return;
    }

    // Validate guarantors
    for (const guarantee of guarantees) {
      if (!guarantee.name.trim() || !guarantee.phone.trim()) {
        setError("Please enter the name and phone of each guarantor.");
        return;
      }

      if (!/^\d{10}$/.test(guarantee.phone.trim())) {
        setError("Each guarantor phone must contain exactly 10 digits.");
        return;
      }
    }

    const customerData = {
      ...formData,
      serialNo: formData.serialNo.trim(),
      name: formData.name.trim(),
      phone: formData.phone.trim(),
      alternatePhone: formData.alternatePhone.trim() || undefined,
      address: formData.address.trim() || undefined,
      aadharNumber: formData.aadharNumber,
      guarantees: guarantees.map((guarantee) => ({
        id: guarantee.id, // Send ID for existing guarantors
        name: guarantee.name.trim(),
        phone: guarantee.phone.trim(),
        relation: guarantee.relation || undefined,
        address: guarantee.address.trim() || undefined,
      })),
    };

    try {
      await onSubmit(customerData);
    } catch (err) {
      setError(err.message || "Failed to save customer.");
    }
  };

  // Reusable input styling
  const inputClass =
    "w-full border border-slate-300 rounded-xl px-4 py-3 outline-none text-sm focus:border-[#0D7C72] focus:ring-2 focus:ring-[#0D7C72]/10 transition";

  const labelClass = "block text-sm font-medium text-slate-700 mb-2";

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-5xl max-h-[95vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 sm:px-8 py-5 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#EAF8F5] text-[#0D7C72] flex items-center justify-center">
              <UserRound size={22} />
            </div>

            <div>
              <h2 className="text-xl font-semibold text-[#102A35]">
                {isEditing ? "Edit Customer" : "Add Customer"}
              </h2>

              <p className="text-sm text-slate-400 mt-0.5">
                {isEditing
                  ? "Update customer and guarantor details"
                  : "Enter customer and guarantor details"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 transition"
          >
            <X size={22} />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto flex-1">
          <div className="px-6 sm:px-8 py-6 space-y-8">
            {/* Customer Information */}
            <section>
              <h3 className="text-lg font-semibold text-[#102A35] mb-5 border-b-2 border-[#0D7C72] w-fit pb-2">
                Customer Information
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Name */}
                <div>
                  <label className={labelClass}>
                    Full Name <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <UserRound
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter customer name"
                      required
                      className={`${inputClass} pl-10`}
                    />
                  </div>
                </div>

                {/* Phone */}
                <div>
                  <label className={labelClass}>
                    Phone Number <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <Phone
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="Enter 10-digit phone number"
                      maxLength={10}
                      inputMode="numeric"
                      required
                      className={`${inputClass} pl-10`}
                    />
                  </div>
                </div>

                {/* Alternate Phone */}
                <div>
                  <label className={labelClass}>Alternate Phone</label>

                  <div className="relative">
                    <Phone
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      name="alternatePhone"
                      value={formData.alternatePhone}
                      onChange={handleChange}
                      placeholder="Alternate phone (optional)"
                      maxLength={10}
                      inputMode="numeric"
                      className={`${inputClass} pl-10`}
                    />
                  </div>
                </div>

                {/* Aadhaar Number */}
                <div>
                  <label className={labelClass}>
                    Aadhaar Number <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <IdCard
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      name="aadharNumber"
                      type="text"
                      value={formData.aadharNumber}
                      onChange={handleAadharChange}
                      placeholder="Enter 12-digit Aadhaar number"
                      maxLength={12}
                      inputMode="numeric"
                      autoComplete="off"
                      required
                      className={`${inputClass} pl-10`}
                    />
                  </div>

                  <p className="text-xs text-slate-400 mt-1">
                    Enter exactly 12 digits
                  </p>
                </div>

                {/* Address */}
                <div>
                  <label className={labelClass}>Address</label>

                  <div className="relative">
                    <MapPin
                      size={18}
                      className="absolute left-3 top-4 text-slate-400"
                    />

                    <textarea
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="Enter address (optional)"
                      rows={1}
                      className={`${inputClass} pl-10 resize-none`}
                    />
                  </div>
                </div>

                {/* Collection Day */}
                <div>
                  <label className={labelClass}>
                    Collection Day <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <CalendarDays
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <select
                      name="collectionDay"
                      value={formData.collectionDay}
                      onChange={handleChange}
                      required
                      className={`${inputClass} pl-10 bg-white`}
                    >
                      <option value="">Select collection day</option>
                      <option value="MONDAY">Monday</option>
                      <option value="WEDNESDAY">Wednesday</option>
                    </select>
                  </div>
                </div>

                {/* Serial Number */}
                <div>
                  <label className={labelClass}>
                    Card / Serial Number <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <Hash
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      name="serialNo"
                      value={formData.serialNo}
                      onChange={handleChange}
                      placeholder="e.g. VAF-001"
                      required
                      className={`${inputClass} pl-10`}
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Guarantors */}
            <section>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div>
                  <h3 className="text-lg font-semibold text-[#102A35] border-b-2 border-[#0D7C72] w-fit pb-2">
                    Guarantors
                  </h3>

                  <p className="text-sm text-slate-500 mt-2">
                    Add one or more guarantors for this customer
                  </p>
                </div>

                <button
                  type="button"
                  onClick={addGuarantee}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#0D7C72] text-[#0D7C72] hover:bg-[#EAF8F5] text-sm font-semibold transition"
                >
                  <Plus size={18} />
                  Add Guarantor
                </button>
              </div>

              {guarantees.length === 0 && (
                <div className="border border-dashed border-slate-300 rounded-xl p-6 text-center">
                  <Users size={26} className="mx-auto text-slate-400 mb-2" />

                  <p className="text-sm text-slate-500">
                    No guarantors added yet.
                  </p>

                  <p className="text-xs text-slate-400 mt-1">
                    Click Add Guarantor to add details.
                  </p>
                </div>
              )}

              <div className="space-y-4">
                {guarantees.map((guarantee, index) => (
                  <div
                    key={guarantee.id ?? index}
                    className="border border-slate-200 rounded-xl p-4 bg-slate-50/70"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <p className="text-sm font-semibold text-slate-700">
                        Guarantor {index + 1}
                      </p>

                      <button
                        type="button"
                        onClick={() => removeGuarantee(index)}
                        className="p-2 rounded-lg text-red-500 hover:bg-red-50 transition"
                        title="Remove guarantor"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Guarantor Name */}
                      <div>
                        <label className={labelClass}>
                          Name <span className="text-red-500">*</span>
                        </label>

                        <input
                          value={guarantee.name}
                          onChange={(e) =>
                            handleGuaranteeChange(index, "name", e.target.value)
                          }
                          placeholder="Enter guarantor name"
                          className={inputClass}
                        />
                      </div>

                      {/* Guarantor Phone */}
                      <div>
                        <label className={labelClass}>
                          Phone <span className="text-red-500">*</span>
                        </label>

                        <input
                          value={guarantee.phone}
                          onChange={(e) =>
                            handleGuaranteeChange(
                              index,
                              "phone",
                              e.target.value,
                            )
                          }
                          placeholder="Enter 10-digit phone"
                          maxLength={10}
                          inputMode="numeric"
                          className={inputClass}
                        />
                      </div>

                      {/* Relation */}
                      <div>
                        <label className={labelClass}>Relationship</label>

                        <select
                          value={guarantee.relation}
                          onChange={(e) =>
                            handleGuaranteeChange(
                              index,
                              "relation",
                              e.target.value,
                            )
                          }
                          className={`${inputClass} bg-white`}
                        >
                          <option value="">Select relationship</option>
                          <option value="Father">Father</option>
                          <option value="Mother">Mother</option>
                          <option value="Brother">Brother</option>
                          <option value="Sister">Sister</option>
                          <option value="Spouse">Spouse</option>
                          <option value="Friend">Friend</option>
                          <option value="Relative">Relative</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>

                      {/* Guarantor Address */}
                      <div>
                        <label className={labelClass}>Address</label>

                        <input
                          value={guarantee.address}
                          onChange={(e) =>
                            handleGuaranteeChange(
                              index,
                              "address",
                              e.target.value,
                            )
                          }
                          placeholder="Enter address (optional)"
                          className={inputClass}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Error */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-3 text-sm">
                {error}
              </div>
            )}
          </div>

          {/* Modal Footer */}
          <div className="flex justify-end gap-3 px-6 sm:px-8 py-5 border-t border-slate-200 bg-white sticky bottom-0">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold transition disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="px-5 py-3 rounded-xl bg-[#0D7C72] hover:bg-[#09665E] text-white text-sm font-semibold flex items-center gap-2 transition disabled:opacity-60"
            >
              {loading ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  {isEditing ? <Pencil size={18} /> : <Plus size={18} />}
                  {isEditing ? "Update Customer" : "Save Customer"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddCustomerModal;
