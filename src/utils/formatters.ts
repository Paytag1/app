import { format, formatDistanceToNow } from 'date-fns';

export const formatCurrency = (amount: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency,
    }).format(amount);
};

export const shortenAddress = (address: string, chars: number = 4) => {
    if (!address) return '';
    return `${address.substring(0, chars + 2)}...${address.substring(address.length - chars)}`;
};

export const formatDate = (date: string | Date, formatStr: string = 'PPp') => {
    try {
        let dateObj: Date;
        
        if (typeof date === 'string') {
            // Check if it's a Hedera timestamp (seconds.nanoseconds format)
            if (date.includes('.') && !date.includes('-') && !date.includes('T')) {
                const seconds = parseFloat(date);
                dateObj = new Date(seconds * 1000);
            } else {
                dateObj = new Date(date);
            }
        } else {
            dateObj = date;
        }
        
        if (isNaN(dateObj.getTime())) {
            return 'Invalid date';
        }
        return format(dateObj, formatStr);
    } catch (error) {
        return 'Invalid date';
    }
};

export const formatRelativeTime = (date: string | Date) => {
    return formatDistanceToNow(new Date(date), { addSuffix: true });
};


export const formatCrypto = (amount: string, decimals: number = 6) => {
    const num = parseFloat(amount);
    if (isNaN(num)) return '0';
    return num.toLocaleString(undefined, {
        maximumFractionDigits: decimals,
    });
};
