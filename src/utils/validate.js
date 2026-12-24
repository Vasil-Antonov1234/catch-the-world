export function validate(values, isEditProfile = false) {
	const errors = {};

	// Validate Email
	if (values.email === "") {
		errors["email"] = "Email is required";
	};

	if (values.email && values.email.length < 9) {
		errors["email"] = "Email must be at least 9 characters long";
	};

	if (values.email && !values.email.match(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/)) {
		errors["email"] = "Invalid email address";
	};

	// Validate Password
	if (values.password === "" && !isEditProfile) {
		errors["password"] = "Password is required";
	};

	if (values.password && values.confirmPassword && values.password !== values.confirmPassword) {
		errors["password"] = "Passwords mismatch";
		errors["confirmPassword"] = "Password mismatch";
	};

	if (values.password && values.password.length < 6) {
		errors["password"] = "Password must be at least 6 characters long";
	};

	// Validate Confirm Password
	if (values.confirmPassword === "" && !isEditProfile) {
		errors["confirmPassword"] = "Confirm password is required";
	};

	// Validate Change Password
	if (values.oldPassword && values.newPassword === "") {
		errors["newPassword"] = "New password is required";
	};

	if (values.oldPassword && values.oldPassword.length < 6) {
		errors["oldPassword"] = "Old password must be at least 6 characters long";
	};

	if (values.newPassword && values.oldPassword === "") {
		errors["oldPassword"] = "Old password is required";
	};

	if (values.oldPassword && values.newPassword && values.confirmNewPassword === "") {
		errors["confirmNewPassword"] = "Confirm new password is required";
	};

	if (values.oldPassword && values.newPassword && values.confirmNewPassword && values.newPassword !== values.confirmNewPassword) {
		errors["newPassword"] = "Passwords mismatch";
		errors["confirmNewPassword"] = "Password mismatch";
	};

	if (values.oldPassword && values.newPassword && values.confirmNewPassword && values.oldPassword === values.newPassword) {
		errors["newPassword"] = "New password cannot be the same as old password";
	};

	if (values.newPassword && values.newPassword.length < 6) {
		errors["newPassword"] = "New password must be at least 6 characters long";
	};

	// Validate Full Name
	if (values.fullName === "") {
		errors["fullName"] = "Full name is required"
	};

	if (values.fullName && values.fullName.length < 2) {
		errors["fullName"] = "Full name must be at least 2 characters long";
	};

	// Validate Trip Name
	if (values.name === "") {
		errors["name"] = "Trip name is required";
	};

	if (values.name && values.name.length < 2) {
		errors["name"] = "Trip name must be at least 2 characters long";
	};

	// Validate Location
	if (values.location === "") {
		errors["location"] = "Location is required";
	};

	if (values.location && values.location.length < 2) {
		errors["location"] = "Location must be at least 2 characters long";
	};

	// Validate Start Date
	if (values.startdate === null) {
		errors["startdate"] = "Date for the trip is required";
	};

	// Validate End Date
	if (values.enddate === null) {
		errors["enddate"] = "Date for the trip is required";
	};

	// Validate the end date cannot be before the start date
	if (values.startdate && values.enddate && values.enddate < values.startdate) {
		errors["enddate"] = "The end date cannot be before the start date";
	};

	// Validate valid image URL for poster
	if (values.poster && !values.poster.match(/^https?:\/\//) && !values.poster.startsWith("file://")) {
		errors["poster"] = "Invalid URL adress";
	};

	// Validate valid image URL for avatarUrl
	if (values.avatarUrl && !values.avatarUrl.match(/^https?:\/\//) && !values.avatarUrl.startsWith("file://")) {
		errors["avatarUrl"] = "Invalid URL adress";
	};

	return errors;
};