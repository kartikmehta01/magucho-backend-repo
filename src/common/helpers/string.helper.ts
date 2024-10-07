import { isUUID } from 'class-validator';

export function getfilterCondition(
  idOrSlug: string,
): Record<string, string | string[]> {
  return isUUID(idOrSlug) ? { id: idOrSlug } : { slug: idOrSlug };
}

export function getfilterUserCondition(
  idOrUsername: string,
): Record<string, string> {
  return isUUID(idOrUsername)
    ? { id: idOrUsername }
    : { userName: idOrUsername };
}

export function getfilterBookingCondition(
  idOrNumber: string,
): Record<string, string> {
  return isUUID(idOrNumber)
    ? { id: idOrNumber }
    : { bookingNumber: idOrNumber };
}

export function generatePassword({
  minLength = 8,
  maxLength = 128,
}: {
  minLength?: number;
  maxLength?: number;
}): string {
  // Define the character sets for each required character type
  const lowercaseChars = 'abcdefghijklmnopqrstuvwxyz';
  const uppercaseChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const digitChars = '0123456789';
  const specialChars = '$@$!%*?&';

  // Define the minimum and maximum length of the password

  // Generate a random password within the specified length range
  const passwordLength =
    Math.floor(Math.random() * (maxLength - minLength + 1)) + minLength;

  // Initialize the password as an empty string
  let password = '';

  // Ensure that the generated password matches the regex pattern
  while (
    !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[$@$!%*?&])[A-Za-z\d$@$!%*?&]{8,128}$/.test(
      password,
    )
  ) {
    password = '';

    // Add at least one character from each required character type
    password +=
      lowercaseChars[Math.floor(Math.random() * lowercaseChars.length)];
    password +=
      uppercaseChars[Math.floor(Math.random() * uppercaseChars.length)];
    password += digitChars[Math.floor(Math.random() * digitChars.length)];
    password += specialChars[Math.floor(Math.random() * specialChars.length)];

    // Fill the remaining characters randomly
    while (password.length < passwordLength) {
      const randomCharSet = Math.floor(Math.random() * 4);
      switch (randomCharSet) {
        case 0:
          password +=
            lowercaseChars[Math.floor(Math.random() * lowercaseChars.length)];
          break;
        case 1:
          password +=
            uppercaseChars[Math.floor(Math.random() * uppercaseChars.length)];
          break;
        case 2:
          password += digitChars[Math.floor(Math.random() * digitChars.length)];
          break;
        case 3:
          password +=
            specialChars[Math.floor(Math.random() * specialChars.length)];
          break;
        default:
          break;
      }
    }
  }

  return password;
}

// TODO: Move to dates helper
export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export function getDatesBetween(startDate: Date, endDate: Date): Date[] {
  const dates = [];
  const currentDate = new Date(startDate);
  while (currentDate <= endDate) {
    dates.push(new Date(currentDate));
    currentDate.setDate(currentDate.getDate() + 1);
  }
  return dates;
}

export function removeSpecialCharacters(input: string): string {
  // Use a regular expression to replace all characters that are not letters or numbers
  return input.replace(/[^a-zA-Z0-9]/g, '');
}

export function capitalize(str: string): string {
  return str
    .split(' ')
    .map((word) => {
      return word[0].toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');
}

export function maskIdNumber(idNumber: string): string {
  const length = idNumber.length;

  if (length <= 10) {
    return 'X'.repeat(length - 3) + idNumber.slice(-3);
  } else {
    return 'X'.repeat(length - 4) + idNumber.slice(-4);
  }
}

export function snakeCaseToCapitalCase(str) {
  return str
    .split('_')
    .map((word) => capitalize(word))
    .join(' ');
}

export function createLabelsFromValues(values) {
  return values.map((val) => ({
    value: val,
    label: snakeCaseToCapitalCase(val),
  }));
}

export function replaceEmtpyStringWithNull(value: string): string | null {
  return value.trim() === '' ? null : value;
}
