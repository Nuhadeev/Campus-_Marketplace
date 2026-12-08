function validateName(field) {
    if (field == "") return "Full name is required.";
    else if (field.length < 3) return "Name must be at least 3 characters.";
    return "";
}

function validateEmail(field) {
    if (field == "") return "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field))
        return "Enter a valid email (e.g. name@campus.edu).";
    return "";
}

function validatePhone(field) {
    if (field == "") return "Phone number is required.";
    else if (!/^05[0-9]{8}$/.test(field))
        return "Phone must start with 05 and have 10 digits.";
    return "";
}

function validatePassword(field) {
    if (field == "") return "Password is required.";
    else if (field.length < 8) return "Password must be at least 8 characters.";
    else if (!/[A-Za-z]/.test(field) || !/[0-9]/.test(field))
        return "Use at least one letter and one number.";
    return "";
}

function validateLoginPassword(field) {
    if (field == "") return "Password is required.";
    return "";
}

function validateConfirm(password, confirm) {
    if (confirm == "") return "Please confirm your password.";
    else if (password != confirm) return "Passwords do not match.";
    return "";
}

function validateTitle(field) {
    if (field == "") return "Item title is required.";
    else if (field.length < 3) return "Title must be at least 3 characters.";
    return "";
}

function validatePrice(field) {
    if (field == "" || isNaN(field)) return "Enter the price as a number.";
    else if (field <= 0) return "Price must be greater than 0.";
    return "";
}

function validateSelect(field, label) {
    if (field == "") return "Please choose a " + label + ".";
    return "";
}

function validateText(field, label, min) {
    if (field == "") return label + " is required.";
    else if (field.length < min)
        return label + " must be at least " + min + " characters.";
    return "";
}
