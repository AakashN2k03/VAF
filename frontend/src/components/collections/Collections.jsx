import { useMemo, useState } from "react";
import { Check, Search, X } from "lucide-react";

const initialCustomers = [
	{
		id: 1,
		card: "VAF-001",
		name: "Lakshmi Devi",
		phone: "98765 43210",
		day: "Monday",
		status: "Paid",
		installment: 5,
	},
	{
		id: 2,
		card: "VAF-003",
		name: "Kavitha R",
		phone: "98430 77821",
		day: "Monday",
		status: "Unpaid",
		installment: 3,
	},
	{
		id: 3,
		card: "VAF-005",
		name: "Meena Kumari",
		phone: "97100 88231",
		day: "Monday",
		status: "Late",
		installment: 6,
	},
	{
		id: 4,
		card: "VAF-007",
		name: "Anbu Selvi",
		phone: "96770 34218",
		day: "Monday",
		status: "Paid",
		installment: 11,
	},
	{
		id: 5,
		card: "VAF-009",
		name: "Prakash M",
		phone: "97910 27766",
		day: "Monday",
		status: "Paid",
		installment: 8,
	},
	{
		id: 6,
		card: "VAF-002",
		name: "Murugan S",
		phone: "97890 12345",
		day: "Wednesday",
		status: "Unpaid",
		installment: 7,
	},
	{
		id: 7,
		card: "VAF-004",
		name: "Senthil Kumar",
		phone: "99620 45012",
		day: "Wednesday",
		status: "Paid",
		installment: 9,
	},
	{
		id: 8,
		card: "VAF-006",
		name: "Rajesh Babu",
		phone: "98940 66120",
		day: "Wednesday",
		status: "Paid",
		installment: 2,
	},
	{
		id: 9,
		card: "VAF-008",
		name: "Dhanalakshmi",
		phone: "98650 19904",
		day: "Wednesday",
		status: "Unpaid",
		installment: 4,
	},
	{
		id: 10,
		card: "VAF-010",
		name: "Saraswathi",
		phone: "99440 71345",
		day: "Wednesday",
		status: "Paid",
		installment: 10,
	},
];

const formatCurrency = (amount) =>
	new Intl.NumberFormat("en-IN", {
		style: "currency",
		currency: "INR",
		maximumFractionDigits: 0,
	}).format(amount);

const statusStyles = {
	Paid: "bg-emerald-50 text-emerald-700",
	Unpaid: "bg-amber-50 text-amber-700",
	Late: "bg-red-50 text-red-700",
};

function CollectModal({ customer, onClose, onConfirm }) {
	const [method, setMethod] = useState("Cash");
	const [lateFine, setLateFine] = useState(customer.status === "Late");
	const [gpayCharge, setGpayCharge] = useState(false);

	const total =
		1000 + (lateFine ? 200 : 0) + (method === "GPay" && gpayCharge ? 50 : 0);

	return (
		<div
			className="fixed inset-0 z-[70] bg-slate-900/40 flex items-end sm:items-center justify-center p-0 sm:p-4"
			onClick={onClose}
		>
			<div
				className="bg-white w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl shadow-xl"
				onClick={(event) => event.stopPropagation()}
			>
				<div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
					<h3 className="text-lg font-semibold">Collect Payment</h3>
					<button
						type="button"
						onClick={onClose}
						className="text-slate-400 hover:text-slate-700"
						aria-label="Close"
					>
						<X size={20} />
					</button>
				</div>

				<div className="p-6 space-y-5">
					<div className="bg-slate-50 rounded-xl p-4 text-sm space-y-2">
						<div className="flex justify-between">
							<span className="text-slate-500">Customer</span>
							<b>{customer.name}</b>
						</div>
						<div className="flex justify-between">
							<span className="text-slate-500">Installment</span>
							<b>{customer.installment} of 10</b>
						</div>
						<div className="flex justify-between">
							<span className="text-slate-500">Amount due</span>
							<b>{formatCurrency(1000)}</b>
						</div>
					</div>

					<div>
						<p className="text-sm font-medium text-slate-600 mb-2">
							Payment method
						</p>
						<div className="grid grid-cols-2 gap-2">
							{["Cash", "GPay"].map((option) => (
								<button
									key={option}
									type="button"
									onClick={() => setMethod(option)}
									className={`py-2.5 rounded-xl border text-sm font-medium ${
										method === option
											? "border-[#0D7C72] bg-[#EAF8F5] text-[#08796F]"
											: "border-slate-300"
									}`}
								>
									{option}
								</button>
							))}
						</div>
					</div>

					<label className="flex items-center gap-3 text-sm">
						<input
							type="checkbox"
							checked={lateFine}
							onChange={(event) => setLateFine(event.target.checked)}
							className="w-4 h-4 accent-[#0D7C72]"
						/>
						Late fine (+₹200)
					</label>

					<label
						className={`flex items-center gap-3 text-sm ${
							method !== "GPay" ? "opacity-40" : ""
						}`}
					>
						<input
							type="checkbox"
							disabled={method !== "GPay"}
							checked={gpayCharge}
							onChange={(event) => setGpayCharge(event.target.checked)}
							className="w-4 h-4 accent-[#0D7C72]"
						/>
						GPay charge (+₹50)
					</label>

					<div className="border-t border-slate-100 pt-4 flex items-center justify-between gap-4">
						<div>
							<p className="text-sm text-slate-500">Total amount</p>
							<p className="text-2xl font-semibold">{formatCurrency(total)}</p>
						</div>
						<button
							type="button"
							onClick={() =>
								onConfirm(customer, {
									method,
									lateFine,
									gpayCharge,
									total,
								})
							}
							className="px-5 py-3 rounded-xl bg-[#0D7C72] hover:bg-[#09665E] text-white text-sm font-semibold"
						>
							Confirm Payment
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}

function PaymentReceivedModal({ customer, details, onClose }) {
	const lateFine = details.lateFine ? 200 : 0;
	const gpayCharge = details.gpayCharge ? 50 : 0;

	return (
		<div
			className="fixed inset-0 z-[70] bg-slate-900/40 flex items-center justify-center p-4"
			onClick={onClose}
		>
			<div
				className="bg-white w-full max-w-sm rounded-2xl shadow-xl p-6 text-center"
				onClick={(event) => event.stopPropagation()}
			>
				<div className="w-14 h-14 mx-auto rounded-full bg-emerald-50 text-emerald-600 grid place-items-center">
					<Check size={28} strokeWidth={2.5} />
				</div>

				<h3 className="text-xl font-semibold mt-4">Payment received</h3>

				<p className="text-3xl font-semibold mt-4">
					{formatCurrency(details.total)}
				</p>

				<p className="text-sm text-slate-500 mt-2">
					{customer.name} · {details.method}
				</p>

				<p className="text-xs text-slate-400 mt-3">
					Loan payment {formatCurrency(1000)}
					{lateFine > 0 && ` · Late fine ${formatCurrency(lateFine)}`}
					{gpayCharge > 0 && ` · GPay charge ${formatCurrency(gpayCharge)}`}
				</p>

				<button
					type="button"
					onClick={onClose}
					className="w-full mt-6 py-3 rounded-xl bg-[#0D7C72] hover:bg-[#09665E] text-white font-semibold"
				>
					Done
				</button>
			</div>
		</div>
	);
}

export default function Collections() {
	const [customers, setCustomers] = useState(initialCustomers);
	const [day, setDay] = useState("Monday");
	const [query, setQuery] = useState("");
	const [filter, setFilter] = useState("All");
	const [selectedCustomer, setSelectedCustomer] = useState(null);
	const [receivedPayment, setReceivedPayment] = useState(null);

	const dayCustomers = useMemo(
		() => customers.filter((customer) => customer.day === day),
		[customers, day],
	);

	const filteredCustomers = dayCustomers.filter((customer) => {
		const matchesStatus = filter === "All" || customer.status === filter;
		const matchesQuery = `${customer.name} ${customer.phone} ${customer.card}`
			.toLowerCase()
			.includes(query.trim().toLowerCase());
		return matchesStatus && matchesQuery;
	});

	const paidCount = dayCustomers.filter((customer) => customer.status === "Paid")
		.length;
	const pendingCount = dayCustomers.length - paidCount;

	const [paymentDetails, setPaymentDetails] = useState(null);

	const confirmPayment = (customer, details) => {
		setCustomers((current) =>
			current.map((item) =>
				item.id === customer.id
					? { ...item, status: "Paid", installment: Math.min(item.installment + 1, 10) }
					: item,
			),
		);
		setReceivedPayment({ customer, details });
		setSelectedCustomer(null);
	};

	return (
		<div className="space-y-5">
			<div className="flex gap-2">
				{["Monday", "Wednesday"].map((option) => (
					<button
						key={option}
						type="button"
						onClick={() => setDay(option)}
						className={`flex-1 sm:flex-none px-6 py-3 rounded-xl font-medium ${
							day === option
								? "bg-[#0D7C72] text-white"
								: "bg-white border border-slate-200 text-slate-600"
						}`}
					>
						{option} Collections
					</button>
				))}
			</div>

			<div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
				{[
					["Customers", dayCustomers.length],
					["Collected", formatCurrency(paidCount * 1000)],
					["Still to collect", formatCurrency(pendingCount * 1000)],
				].map(([label, value]) => (
					<div
						key={label}
						className="bg-white border border-slate-200 rounded-2xl p-5"
					>
						<p className="text-sm text-slate-500">{label}</p>
						<p className="text-2xl font-semibold mt-2">{value}</p>
					</div>
				))}
			</div>

			<div className="flex flex-col lg:flex-row gap-3 lg:items-center">
				<div className="flex-1 flex items-center gap-3 bg-white border border-slate-200 rounded-xl px-4 h-12">
					<Search size={18} className="text-slate-400 shrink-0" />
					<input
						value={query}
						onChange={(event) => setQuery(event.target.value)}
						placeholder="Search name, phone or card"
						className="w-full outline-none text-sm bg-transparent"
					/>
				</div>

				<div className="flex gap-2 flex-wrap">
					{["All", "Paid", "Unpaid", "Late"].map((option) => (
						<button
							key={option}
							type="button"
							onClick={() => setFilter(option)}
							className={`px-4 py-2.5 rounded-full text-sm ${
								filter === option
									? "bg-slate-900 text-white"
									: "bg-white border border-slate-200 text-slate-600"
							}`}
						>
							{option}
						</button>
					))}
				</div>
			</div>

			<div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
				<div className="overflow-x-auto">
					<table className="w-full text-left min-w-[720px]">
						<thead className="text-sm text-slate-500 border-b border-slate-100">
							<tr>
								<th className="px-5 py-4 font-medium">Card No.</th>
								<th className="px-5 py-4 font-medium">Customer</th>
								<th className="px-5 py-4 font-medium">Phone</th>
								<th className="px-5 py-4 font-medium">Weekly Due</th>
								<th className="px-5 py-4 font-medium">Status</th>
								<th className="px-5 py-4 font-medium">Action</th>
							</tr>
						</thead>
						<tbody className="divide-y divide-slate-100">
							{filteredCustomers.map((customer) => (
								<tr key={customer.id} className="text-sm hover:bg-slate-50">
									<td className="px-5 py-4 text-slate-600">{customer.card}</td>
									<td className="px-5 py-4 font-semibold text-slate-800">
										{customer.name}
									</td>
									<td className="px-5 py-4 text-slate-600">{customer.phone}</td>
									<td className="px-5 py-4 font-medium">{formatCurrency(1000)}</td>
									<td className="px-5 py-4">
										<span
											className={`inline-block px-3 py-1.5 rounded-full text-xs font-medium ${statusStyles[customer.status]}`}
										>
											{customer.status}
										</span>
									</td>
									<td className="px-5 py-4">
										{customer.status === "Paid" ? (
											<span className="inline-flex items-center gap-1 text-emerald-600 text-sm">
												<Check size={16} /> Done
											</span>
										) : (
											<button
												type="button"
												onClick={() => setSelectedCustomer(customer)}
												className="px-4 py-2 rounded-lg bg-[#0D7C72] hover:bg-[#09665E] text-white text-sm font-semibold"
											>
												Collect
											</button>
										)}
									</td>
								</tr>
							))}

							{filteredCustomers.length === 0 && (
								<tr>
									<td
										colSpan={6}
										className="text-center py-12 text-slate-400"
									>
										No customers match this list.
									</td>
								</tr>
							)}
						</tbody>
					</table>
				</div>
			</div>

			{selectedCustomer && (
				<CollectModal
					customer={selectedCustomer}
					onClose={() => setSelectedCustomer(null)}
					onConfirm={confirmPayment}
				/>
			)}

			{receivedPayment && (
				<PaymentReceivedModal
					customer={receivedPayment.customer}
					details={receivedPayment.details}
					onClose={() => setReceivedPayment(null)}
				/>
			)}
		</div>
	);
}
