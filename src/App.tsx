import { FC } from "react";
import "./App.css";
import CurrencySwapForm from "./components/CurrencySwapForm";
import { Header } from "./layouts/Header";

const App: FC = () => {
  return (
    <div className="app-container pt-10 px-5">
      <Header />
      <CurrencySwapForm />
    </div>
  );
};

export default App;
