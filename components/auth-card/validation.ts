export interface PasswordStrength {
  score: 0 | 1 | 2 | 3;
  label: "Weak" | "Medium" | "Strong";
  barColorClass: string;
  textColorClass: string;
  widthClass: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateFullName(value: string): string {
  if (!value.trim()) return "Full name is required";
  return "";
}

export function validateEmployerId(value: string): string {
  if (!value.trim()) return "Please enter your Employer ID";
  return "";
}

export function validateEmail(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "Email is required";
  if (!EMAIL_REGEX.test(trimmed)) return "Please enter a valid email address";
  return "";
}

export function validatePassword(value: string): string {
  if (!value) return "Password is required";
  if (value.length < 8) return "Password must be at least 8 characters";
  return "";
}

export function validateConfirmPassword(
  password: string,
  confirmPassword: string
): string {
  if (!confirmPassword) return "Please confirm your password";
  if (confirmPassword !== password) return "Passwords must match";
  return "";
}

export function getPasswordStrength(password: string): PasswordStrength {
  if (!password) {
    return {
      score: 0,
      label: "Weak",
      barColorClass: "bg-[#f73e5d]",
      textColorClass: "text-red-200",
      widthClass: "w-0",
    };
  }

  let checks = 0;
  if (password.length >= 8) checks += 1;
  if (password.length >= 12) checks += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) checks += 1;
  if (/\d/.test(password)) checks += 1;
  if (/[^A-Za-z0-9]/.test(password)) checks += 1;

  if (password.length < 8 || checks <= 2) {
    return {
      score: 1,
      label: "Weak",
      barColorClass: "bg-[#f73e5d]",
      textColorClass: "text-red-200",
      widthClass: "w-1/3",
    };
  }

  if (checks <= 3) {
    return {
      score: 2,
      label: "Medium",
      barColorClass: "bg-[#f6c648]",
      textColorClass: "text-[#f6c648]",
      widthClass: "w-2/3",
    };
  }

  return {
    score: 3,
    label: "Strong",
    barColorClass: "bg-emerald-400",
    textColorClass: "text-emerald-300",
    widthClass: "w-full",
  };
}
