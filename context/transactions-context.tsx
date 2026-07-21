import React, { createContext, useContext, useMemo, useState } from "react";

export interface Transaction {
  id: string;
  category: string;
  amount: number;
  paymentMode: string;
  bank: string | null;
  remarks: string | null;
  timestamp: Date;
}

interface TransactionsContextType {
  transactions: Transaction[];
  addTransaction: (transaction: Transaction) => void;
  clearTransactions: () => void;
}

const TransactionsContext = createContext<TransactionsContextType | undefined>(
  undefined,
);

export function TransactionsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const addTransaction = (transaction: Transaction) => {
    setTransactions((prev) => [...prev, transaction]);
  };

  const clearTransactions = () => {
    setTransactions([]);
  };

  const value = useMemo(
    () => ({
      transactions,
      addTransaction,
      clearTransactions,
    }),
    [transactions],
  );

  return (
    <TransactionsContext.Provider value={value}>
      {children}
    </TransactionsContext.Provider>
  );
}

export function useTransactions() {
  const context = useContext(TransactionsContext);
  if (!context) {
    throw new Error(
      "useTransactions must be used within a TransactionsProvider",
    );
  }
  return context;
}
