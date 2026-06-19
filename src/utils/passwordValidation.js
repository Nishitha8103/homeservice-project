const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).{9,}$/;

export const PASSWORD_REQUIREMENT_MESSAGE =
  'Password must be at least 9 characters long and include uppercase, lowercase, number, and special character.';

export const isPasswordStrong = (password) => PASSWORD_REGEX.test(password);


