export const formatCurrency = (value, options = {}) => {
    const amount = Number(value || 0);
    const {
        locale = 'en-IN',
        currency = 'INR',
        minimumFractionDigits = 2,
        maximumFractionDigits = 2,
    } = options;

    return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
        minimumFractionDigits,
        maximumFractionDigits,
    }).format(amount);
};
