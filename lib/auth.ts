

export function passwordMeetsStandard(password: string): boolean {
  if (!password || password.length < 8) return false;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>_\-\\[\]\/;'+=~`]/.test(password);
  return hasUpper && hasLower && hasNumber && hasSpecial;
}
