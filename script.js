document.addEventListener("DOMContentLoaded", () => {
	const form = document.getElementById("demoForm");
	if (!form) {
		return;
	}

	const message = document.getElementById("formMessage");
	const summary = document.getElementById("submissionSummary");
	const summaryList = summary ? summary.querySelector("dl") : null;
	const storageKey = "dentalcoDemoLead";

	const setMessage = (text, type) => {
		if (!message) {
			return;
		}

		message.textContent = text;
		message.className = "form-message";
		if (type) {
			message.classList.add(type === "success" ? "is-success" : "is-error");
		}
	};

	const renderSummary = (lead) => {
		if (!summary || !summaryList) {
			return;
		}

		const fields = [
			["Practice", lead.practiceName],
			["Contact", lead.contactName],
			["Email", lead.email],
			["Phone", lead.phone || "Not provided"],
			["Locations", lead.locations],
			["Priority", lead.priority],
			["Notes", lead.notes || "No notes provided"],
			["Saved", new Date(lead.savedAt).toLocaleString()]
		];

		summaryList.innerHTML = fields
			.map(([label, value]) => `<dt>${label}</dt><dd>${value}</dd>`)
			.join("");
		summary.hidden = false;
	};

	const storedLead = window.localStorage.getItem(storageKey);
	if (storedLead) {
		try {
			renderSummary(JSON.parse(storedLead));
		} catch {
			window.localStorage.removeItem(storageKey);
		}
	}

	form.addEventListener("submit", (event) => {
		event.preventDefault();
		if (!form.reportValidity()) {
			setMessage("Complete the required fields before scheduling a demo.", "error");
			return;
		}

		const formData = new FormData(form);
		const locationsField = document.getElementById("locations");
		const priorityField = document.getElementById("priority");
		const lead = {
			practiceName: String(formData.get("practiceName") || "").trim(),
			contactName: String(formData.get("contactName") || "").trim(),
			email: String(formData.get("email") || "").trim(),
			phone: String(formData.get("phone") || "").trim(),
			locations: locationsField && locationsField.selectedOptions.length > 0
				? locationsField.selectedOptions[0].textContent || ""
				: String(formData.get("locations") || "").trim(),
			priority: priorityField && priorityField.selectedOptions.length > 0
				? priorityField.selectedOptions[0].textContent || ""
				: String(formData.get("priority") || "").trim(),
			notes: String(formData.get("notes") || "").trim(),
			savedAt: new Date().toISOString()
		};

		window.localStorage.setItem(storageKey, JSON.stringify(lead));
		renderSummary(lead);
		setMessage("Demo request saved locally. Connect this form to your backend or CRM endpoint for live lead capture.", "success");
		form.reset();
	});
});