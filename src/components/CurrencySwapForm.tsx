import { FC, useCallback, useEffect, useMemo, useState } from "react";
import "./CurrencySwapForm.css";
import { Button } from "primereact/button";
import {
  Dropdown,
  DropdownChangeEvent,
  DropdownProps,
} from "primereact/dropdown";
import {
  currenciesConverter,
  getAllData,
  getCurrencies,
  getCurrencyPrice,
  getLatestDateTime,
  rateConverter,
} from "../utils/helpers";
import { AllPricesDataProps } from "../utils/interface";
import { InputNumber } from "primereact/inputnumber";
import "primeicons/primeicons.css";
import { parseDateTime } from "../utils/datetime-helper";

const CurrencySwapForm: FC = () => {
  const [allPrices, setAllPrices] = useState<AllPricesDataProps[]>([]);
  const [allCurrenncies, setAllCurrencies] = useState<string[]>([]);
  const [fromAmount, setFromAmount] = useState(0);
  const [toAmount, setToAmount] = useState(0);
  const [fromCurrency, setFromCurrency] = useState("");
  const [toCurrency, setToCurrency] = useState("");
  const [lastestTime, setLastestTime] = useState("");
  const [isLastestTimeUpdate, setIsLastestTimeUpdate] = useState(false);
  const [exRate, setExRate] = useState(0);
  const code = useCallback((currencyName: string) => currencyName || "USD", []);
  const imageUrl = useCallback(
    (currencyName: string) =>
      `/src/assets/token-icons/${code(currencyName)}.svg`,
    []
  );
  const spinningIcon = useMemo(
    () => (isLastestTimeUpdate ? "pi-spin" : ""),
    [isLastestTimeUpdate]
  );
  useEffect(() => {
    const fetchAllData = async () => {
      try {
        const prices = await getAllData();
        const currencies = getCurrencies(prices);
        const latestTime = getLatestDateTime(prices);

        setAllPrices(prices);
        setAllCurrencies(currencies);
        setLastestTime(latestTime);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchAllData();
  }, []);

  useEffect(() => {
    if (!fromAmount || !fromCurrency || !toCurrency) return;
    const fromPrice = getCurrencyPrice(allPrices, fromCurrency);
    const toPrice = getCurrencyPrice(allPrices, toCurrency);
    const currencyConversion = currenciesConverter(
      fromPrice,
      toPrice,
      fromAmount
    );
    setToAmount(currencyConversion);
    const rate = rateConverter(fromPrice, toPrice);
    setExRate(rate);
  }, [toCurrency, fromAmount, fromCurrency]);

  useEffect(() => {
    if (fromAmount < 0) {
      console.warn("Amount cannot be negative");
      setFromAmount(0);
    }
  }, [fromAmount]);

  const triggerLatestTimeUpdate = () => {
    setIsLastestTimeUpdate(true);
    setTimeout(() => setIsLastestTimeUpdate(false), 5000);
  };

  const handleCurrenciesSwap = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
    setFromAmount(toAmount);
    setToAmount(0);
  };

  const countryOptionTemplate = (option: string) => {
    if (!option) return null;
    return (
      <div className="flex align-items-center pl-4 pt-1 h-8 hover:bg-slate-600">
        <img
          alt={option || "Unknown"}
          className={`mr-2 pt-1 token-icon token-icon-${code(option)}`}
          src={imageUrl(option)}
          style={{ width: 20, height: 20 }}
          onError={(e: React.SyntheticEvent<HTMLImageElement>) => {
            e.currentTarget.src = "/src/assets/token-icons/USD.svg"; // Fallback icon
          }}
        />
        <span>{option}</span>
      </div>
    );
  };

  const SelectedCountryTemplate = (option: string, props: DropdownProps) => {
    if (!option) {
      return <span>{props.placeholder}</span>;
    }
    return (
      <div className="flex align-items-center">
        <img
          alt={option}
          src={imageUrl(option)}
          className={`mr-2 flag flag-${code(option)}`}
          style={{ width: "18px" }}
        />
        <div>{option}</div>
      </div>
    );
  };
  return (
    <div className="xl:flex xl:justify-center">
      <div className="form-container form-group mt-6 w-full py-5 px-2 rounded-lg md:mx-8 md:w-11/12 md:p-5 xl:w-1/2">
        {/* DESKTOP MODE */}
        <div className="hidden md:block">
          <div className="bg-black w-full h-full p-5 md:flex-row items-center justify-center">
            <label htmlFor="amount" className="block mb-2 font-bold">
              From
            </label>
            <div className="flex items-center space-x-4 justify-between">
              <Dropdown
                aria-label="Select a currency"
                value={fromCurrency}
                options={allCurrenncies}
                onChange={(e) => setFromCurrency(e.value)}
                placeholder="Select a Currency"
                optionLabel="label"
                valueTemplate={SelectedCountryTemplate}
                itemTemplate={countryOptionTemplate}
                className="token-dropdown w-2/5 h-10 p-2 bg-[#374151] rounded-md"
              />
              <InputNumber
                aria-label="Input amount"
                id="amount"
                value={fromAmount}
                onChange={(e) => setFromAmount(e.value ?? 0)}
                className="w-4/6 h-10"
              />
            </div>
          </div>
          <div className="flex items-center justify-center">
            <div
              className="bg-black my-2 py-2 px-4 rounded-lg cursor-pointer hover:bg-slate-700"
              onClick={handleCurrenciesSwap}
            >
              <i className="pi pi-arrow-right-arrow-left text-white"></i>
            </div>
          </div>
          <div className="to-field bg-black w-full h-full p-5 md:flex-row items-center justify-center">
            <div className="hidden md:block">
              <label htmlFor="amount" className="block mb-2 font-bold">
                To
              </label>
              <div className="flex items-center space-x-4 justify-between">
                <Dropdown
                  value={toCurrency}
                  options={allCurrenncies}
                  onChange={(e) => setToCurrency(e.value)}
                  placeholder="Select a Currency"
                  optionLabel="label"
                  valueTemplate={SelectedCountryTemplate}
                  itemTemplate={countryOptionTemplate}
                  className="token-dropdown w-2/5 h-10 p-2 bg-[#374151] rounded-md"
                />
                <InputNumber
                  disabled
                  id="amount"
                  value={toAmount}
                  onValueChange={(e) => setToAmount(e.value ?? 0)}
                  className="w-4/6 h-10"
                />
              </div>
            </div>
          </div>
        </div>
        {/** Mobile mode */}
        <div className="block md:hidden">
          <div className="bg-black w-full h-full p-5 md:flex-row items-center justify-center">
            <div className="flex justify-between mb-2">
              <label htmlFor="amount" className="pt-2 text-xl font-bold">
                From
              </label>
              <Dropdown
                value={fromCurrency}
                options={allCurrenncies}
                onChange={(e: DropdownChangeEvent) => setFromCurrency(e.value)}
                placeholder="Select a Currency"
                optionLabel="label"
                valueTemplate={SelectedCountryTemplate}
                itemTemplate={countryOptionTemplate}
                className="token-dropdown w-2/3 h-10 flex items-center p-5 bg-[#374151] rounded-md"
              />
            </div>
            <div>
              <InputNumber
                id="amount"
                value={fromAmount}
                onValueChange={(e) => setFromAmount(e.value ?? 0)}
                className="w-full h-10"
              />
            </div>
          </div>
          <div className="flex items-center justify-center">
            <div
              className="bg-black my-2 py-2 px-4 rounded-lg cursor-pointer hover:bg-slate-700"
              onClick={handleCurrenciesSwap}
            >
              <i className="pi pi-arrow-right-arrow-left text-white"></i>
            </div>
          </div>
          <div className="to-field bg-black w-full h-full p-5 md:flex-row items-center justify-center">
            <div className="flex justify-between mb-2">
              <label htmlFor="amount" className="pt-2 text-xl font-bold">
                To
              </label>
              <Dropdown
                value={toCurrency}
                options={allCurrenncies}
                onChange={(e) => setToCurrency(e.value)}
                placeholder="Select a Currency"
                optionLabel="label"
                valueTemplate={SelectedCountryTemplate}
                itemTemplate={countryOptionTemplate}
                className="token-dropdown w-2/3 h-10 flex items-center p-5 bg-[#374151] rounded-md"
              />
            </div>
            <div className="flex items-center space-x-4 justify-between">
              <InputNumber
                disabled
                id="amount"
                value={toAmount}
                onChange={(e) => setToAmount(e.value ?? 0)}
                className="w-full h-10"
              />
            </div>
          </div>
        </div>
        <div className="info my-5 text-xs md:text-base">
          <div className="flex justify-between mb-3">
            <p className="font-bold">Exchange Rate:</p>
            <p className="">{exRate}</p>
          </div>
          <div className="flex justify-between">
            <p className="font-bold">Latest update:</p>
            <p>
              {parseDateTime(lastestTime)}
              <span className="text-white" onClick={triggerLatestTimeUpdate}>
                <i className={`pi ${spinningIcon} pi-sync ml-2`}></i>
              </span>
            </p>
          </div>
        </div>
        <div className="flex justify-center">
          <Button
            label="Swap Now"
            onClick={handleCurrenciesSwap}
            className="mt-4 bg-black text-white font-bold rounded-md p-3 w-full"
          />
        </div>
      </div>
    </div>
  );
};

export default CurrencySwapForm;
