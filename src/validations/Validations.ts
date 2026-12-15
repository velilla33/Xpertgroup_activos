export namespace Validations {
    export function isValidEmail(email: string): boolean {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    export function isValidSerial(serial: string): boolean {
        return serial.trim().length > 0;
    }

    export function isValidPurchaseValue(value: number): boolean {
        return Number.isFinite(value) && value >= 0;
    }

    export function isValidDate(date: string): boolean {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return false;
        }

        const year = Number(date.slice(0, 4));
        const month = Number(date.slice(5, 7));
        const day = Number(date.slice(8, 10));
        const isLeapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
        const daysInMonth = [
            31,
            isLeapYear ? 29 : 28,
            31,
            30,
            31,
            30,
            31,
            31,
            30,
            31,
            30,
            31
        ][month - 1] ?? 0;

        return day >= 1 && day <= daysInMonth;
    }
}
