import { AllPricesDataProps } from "./interface";

export async function getAllData() {
  try {
    const response = await fetch("https://interview.switcheo.com/prices.json");
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Error fetching data:", error);
    throw error;
  }
}

export function getCurrencies(prices: AllPricesDataProps[]) {
  return Array.from(new Set(prices.map(({ currency }) => currency)));
}

export function getCurrencyPrice(
  allPrices: AllPricesDataProps[],
  fromCurrency: string
) {
  const currencyPrice = allPrices.find(
    (price) => price.currency === fromCurrency
  );
  return currencyPrice ? currencyPrice.price : 0;
}

export function getLatestDateTime(prices: AllPricesDataProps[]) {
  if (prices?.length) {
    return prices[0].date;
  }
  return "";
}

export function rateConverter(fromPrice: number, toPrice: number) {
  if (fromPrice < 0 || toPrice <= 0) {
    throw new Error("Prices must be positive numbers.");
  }
  return fromPrice / toPrice;
}

export function currenciesConverter(
  fromPrice: number,
  toPrice: number,
  amount: number
) {
  const conversionRate = rateConverter(fromPrice, toPrice);
  return amount * conversionRate;
}
