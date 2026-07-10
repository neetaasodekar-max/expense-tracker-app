import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const DEFAULT_BANKS = ["HDFC", "ICICI", "Axis", "Kotak", "SBI", "Other"];
const DEFAULT_BALANCE = 10000;
const BANKS_STORAGE_KEY = "expense-tracker-banks";
const BALANCE_STORAGE_KEY = "expense-tracker-balance";

interface BanksContextType {
  banks: string[];
  currentBalance: number;
  addBank: (bankName: string) => boolean;
  updateBank: (index: number, bankName: string) => boolean;
  removeBank: (index: number) => void;
  setCurrentBalance: (value: number) => void;
  resetBalance: () => void;
}

const memoryStore = new Map<string, string>();

const safeStorage = {
  getItem: async (key: string) => {
    if (typeof window !== "undefined" && window.localStorage) {
      try {
        return window.localStorage.getItem(key);
      } catch {
        return memoryStore.get(key) ?? null;
      }
    }

    return memoryStore.get(key) ?? null;
  },
  setItem: async (key: string, value: string) => {
    if (typeof window !== "undefined" && window.localStorage) {
      try {
        window.localStorage.setItem(key, value);
        return;
      } catch {
        memoryStore.set(key, value);
      }
    } else {
      memoryStore.set(key, value);
    }
  },
};

const BanksContext = createContext<BanksContextType | undefined>(undefined);

export function BanksProvider({ children }: { children: React.ReactNode }) {
  const [banks, setBanks] = useState<string[]>(DEFAULT_BANKS);
  const [currentBalance, setCurrentBalance] = useState<number>(DEFAULT_BALANCE);

  useEffect(() => {
    const loadStoredState = async () => {
      try {
        const storedBanks = await safeStorage.getItem(BANKS_STORAGE_KEY);
        if (storedBanks) {
          const parsedBanks = JSON.parse(storedBanks);
          if (Array.isArray(parsedBanks) && parsedBanks.length > 0) {
            setBanks(parsedBanks);
          }
        }

        const storedBalance = await safeStorage.getItem(BALANCE_STORAGE_KEY);
        if (storedBalance) {
          const parsedBalance = Number(storedBalance);
          if (!Number.isNaN(parsedBalance)) {
            setCurrentBalance(parsedBalance);
          }
        }
      } catch {
        // ignore storage errors and keep defaults
      }
    };

    void loadStoredState();
  }, []);

  useEffect(() => {
    void safeStorage.setItem(BANKS_STORAGE_KEY, JSON.stringify(banks));
  }, [banks]);

  useEffect(() => {
    void safeStorage.setItem(BALANCE_STORAGE_KEY, String(currentBalance));
  }, [currentBalance]);

  const addBank = (bankName: string) => {
    const trimmedName = bankName.trim();

    if (!trimmedName) {
      return false;
    }

    const alreadyExists = banks.some(
      (bank) => bank.toLowerCase() === trimmedName.toLowerCase(),
    );

    if (alreadyExists) {
      return false;
    }

    setBanks((prevBanks) => [...prevBanks, trimmedName]);
    return true;
  };

  const updateBank = (index: number, bankName: string) => {
    const trimmedName = bankName.trim();

    if (!trimmedName) {
      return false;
    }

    const alreadyExists = banks.some(
      (bank, bankIndex) =>
        bankIndex !== index && bank.toLowerCase() === trimmedName.toLowerCase(),
    );

    if (alreadyExists) {
      return false;
    }

    setBanks((prevBanks) =>
      prevBanks.map((bank, bankIndex) =>
        bankIndex === index ? trimmedName : bank,
      ),
    );
    return true;
  };

  const removeBank = (index: number) => {
    setBanks((prevBanks) =>
      prevBanks.filter((_, bankIndex) => bankIndex !== index),
    );
  };

  const resetBalance = () => {
    setCurrentBalance(DEFAULT_BALANCE);
  };

  const value = useMemo(
    () => ({
      banks,
      currentBalance,
      addBank,
      updateBank,
      removeBank,
      setCurrentBalance: (value: number) => setCurrentBalance(value),
      resetBalance,
    }),
    [banks, currentBalance],
  );

  return (
    <BanksContext.Provider value={value}>{children}</BanksContext.Provider>
  );
}

export function useBanks() {
  const context = useContext(BanksContext);

  if (!context) {
    throw new Error("useBanks must be used within a BanksProvider");
  }

  return context;
}
