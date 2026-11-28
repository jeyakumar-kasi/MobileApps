import {clsx} from 'clsx';
import {twMerge} from 'tailwind-merge';

export function _cn(...inputs) {
    return twMerge(clsx(inputs));
}