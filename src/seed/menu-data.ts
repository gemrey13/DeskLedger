export interface CategoryData {
    id: number;
    name: string;
    sort_order: number;
}

export interface ProductData {
    id: number;
    sku: string;
    category_id: number;
    name: string;
    cost: number;
    base_price: number;
    markup: number;
    active: 0 | 1;
}

export interface ChoiceData {
    id: number;
    code: string;
    name: string;
}

export interface ProductPriceData {
    product_id: number;
    choice_id: number;
    price_override: number;
}


export const categories: CategoryData[] = [
    { id: 1, name: 'Cigarettes', sort_order: 10 },
    { id: 2, name: 'Drinks - Beer', sort_order: 20 },
    { id: 3, name: 'Foods', sort_order: 30 },
];

export const choices: ChoiceData[] = [
    { id: 1, code: 'REG', name: 'Regular Counter Sale' },
    { id: 2, code: 'SMO', name: 'SM Online' },
    { id: 3, code: 'PANDA', name: 'Food Panda' },
    { id: 4, code: 'GRAB', name: 'GrabFood' },
    { id: 5, code: 'ZAP', name: 'ZAP' },
];

export const products: ProductData[] = [
    { id: 101, sku: 'CIG-M', category_id: 1, name: 'Marlboro Red', cost: 10.00, base_price: 15.00, markup: 5.00, active: 1 }, 
    { id: 201, sku: 'BEER-S', category_id: 2, name: 'San Mig Pale', cost: 35.00, base_price: 55.00, markup: 10.00, active: 1 },
];

export const productPrices: ProductPriceData[] = [
    { product_id: 201, choice_id: 3, price_override: 65.00 },
];