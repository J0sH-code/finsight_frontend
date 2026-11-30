import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  TabId,
  Transaction,
  Budget,
  ChatMessage,
  AssetHistory,
  PotentialSaving,
  BudgetOptimization,
  User,
  Category,
  NewTransactionPayload,
} from './types';
import {
  INITIAL_CHAT_MESSAGES,
  POTENTIAL_SAVINGS,
  BUDGET_OPTIMIZATIONS,
} from './mockData';

// TODO (out of scope): chat messages + insights are still mock-fed. Introduce
// backend routes for /api/chat and /api/insights when AI features land.

// Component Imports
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Overview from './components/Overview';
import ExpensesDashboard from './components/ExpensesDashboard';
import SpendingAnalysis from './components/SpendingAnalysis';
import IncomeDashboard from './components/IncomeDashboard';
import BudgetsOverview from './components/BudgetsOverview';
import AssetsDashboard from './components/AssetsDashboard';
import CreateBudgetModal from './components/CreateBudgetModal';
import AuthScreen from './components/AuthScreen';

// Handler Imports
import {
  getAuthenticatedUser,
  loginUser,
  signUpUser,
  logoutUser,
} from './handlers/auth';
import { fetchAppData, refreshTransactions } from './handlers/data';
import { createCategory } from './handlers/category';
import { addIncome, deleteIncome } from './handlers/income';
import {
  addExpense,
  deleteExpense,
} from './handlers/expense';
import { createBudget, deleteBudget } from './handlers/budget';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Backend-backed state
  const [categories, setCategories] = useState<Category[]>([]);
  const [incomes, setIncomes] = useState<Transaction[]>([]);
  const [expenses, setExpenses] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [assetHistory, setAssetHistory] = useState<AssetHistory[]>([]);

  // AI chat / insights remain mock-fed (out of scope for backend work)
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(INITIAL_CHAT_MESSAGES);
  const [potentialSavings] = useState<PotentialSaving[]>(POTENTIAL_SAVINGS);
  const [budgetOptimizations] = useState<BudgetOptimization[]>(BUDGET_OPTIMIZATIONS);

  const [isCreateBudgetModalOpen, setIsCreateBudgetModalOpen] = useState(false);

  // Restore session on boot
  useEffect(() => {
    const restoreSession = async () => {
      const authenticatedUser = await getAuthenticatedUser();
      if (authenticatedUser) {
        setCurrentUser(authenticatedUser);
      }
      setAuthLoading(false);
    };
    restoreSession();
  }, []);

  // Category helpers: the backend stores categoryId, the UI speaks names
  const categoryNameById = useMemo(() => {
    const map = new Map<string, string>();
    categories.forEach((c) => map.set(c.id, c.name));
    return map;
  }, [categories]);

  const categoryIdByName = useMemo(() => {
    const map = new Map<string, string>();
    categories.forEach((c) => map.set(c.name.toLowerCase(), c.id));
    return map;
  }, [categories]);

  const getCategoryName = useCallback(
    (id: string) => categoryNameById.get(id) ?? 'Uncategorized',
    [categoryNameById],
  );

  const getCategoryId = useCallback(
    (name: string): string | null => categoryIdByName.get(name.toLowerCase()) ?? null,
    [categoryIdByName],
  );

  const ensureCategory = useCallback(
    async (name: string): Promise<string | null> => {
      const existing = getCategoryId(name);
      if (existing) return existing;
      if (!currentUser) return null;
      try {
        const created = await createCategory({ name, userId: currentUser.id });
        setCategories((prev) => [...prev, created]);
        return created.id;
      } catch {
        return null;
      }
    },
    [currentUser, getCategoryId],
  );

  // Load all app data when a user is present
  const loadAllData = useCallback(async (user: User) => {
    const appData = await fetchAppData(user);
    if (appData) {
      setCategories(appData.categories);
      setIncomes(appData.incomes);
      setExpenses(appData.expenses);
      setBudgets(appData.budgets);
      setAssetHistory(appData.assetHistory);
    }
  }, []);

  useEffect(() => {
    if (!currentUser) return;
    loadAllData(currentUser);
  }, [currentUser, loadAllData]);

  // Derived metrics
  const totalIncomeCount = incomes.reduce((acc, cur) => acc + cur.amount, 0);
  const totalExpenseCount = expenses.reduce((acc, cur) => acc + Math.abs(cur.amount), 0);
  const remainingCashBalance = totalIncomeCount - totalExpenseCount;
  const currentSavingsPercent =
    totalIncomeCount > 0 ? Math.round((remainingCashBalance / totalIncomeCount) * 100) : 0;

  // Computed absolute values for the AI welcome copy
  const totalAssetsValue = 12450 + 42500 + 21700;
  const totalLiabilitiesValue = 1400 + 1310;
  const absoluteNetWorth = totalAssetsValue - totalLiabilitiesValue;

  const handleLogin = (user: User) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    logoutUser();
    setCurrentUser(null);
    setIncomes([]);
    setExpenses([]);
    setBudgets([]);
    setAssetHistory([]);
    setCategories([]);
  };

  const handleAddIncome = async (raw: {
    source: string;
    amount: number;
    category: string;
    type: string;
    date: string;
  }) => {
    if (!currentUser) return;
    const categoryId = await ensureCategory(raw.category);
    if (!categoryId) return;

    const payload: NewTransactionPayload = {
      amount: Math.abs(raw.amount),
      title: raw.source,
      note: raw.type,
      userId: currentUser.id,
      date: raw.date,
      categoryId,
    };

    try {
      await addIncome(payload);
      const fresh = await refreshTransactions(currentUser, getCategoryName);
      if (fresh) {
        setIncomes(fresh.incomes);
        setExpenses(fresh.expenses);
        setBudgets(fresh.budgets);
      }
      triggerBotWelcomeNotification(
        `You just recorded a new deposit of $${raw.amount} from '${raw.source}'. That raises this month's total cash flow to $${(totalIncomeCount + raw.amount).toLocaleString('en-US')}!`,
      );
    } catch (error) {
      console.error('Failed to add income', error);
    }
  };

  const handleDeleteIncome = async (id: string) => {
    if (!currentUser) return;
    try {
      await deleteIncome(currentUser.id, id);
      const fresh = await refreshTransactions(currentUser, getCategoryName);
      if (fresh) {
        setIncomes(fresh.incomes);
        setExpenses(fresh.expenses);
        setBudgets(fresh.budgets);
      }
    } catch (error) {
      console.error('Failed to delete income', error);
    }
  };

  const handleAddExpense = async (raw: {
    source: string;
    amount: number;
    category: string;
    type: string;
    date: string;
  }) => {
    if (!currentUser) return;
    const categoryId = await ensureCategory(raw.category);
    if (!categoryId) return;

    const payload: NewTransactionPayload = {
      amount: Math.abs(raw.amount),
      title: raw.source,
      note: raw.type,
      userId: currentUser.id,
      date: raw.date,
      categoryId,
    };

    try {
      await addExpense(payload);
      const fresh = await refreshTransactions(currentUser, getCategoryName);
      if (fresh) {
        setIncomes(fresh.incomes);
        setExpenses(fresh.expenses);
        setBudgets(fresh.budgets);
      }
      triggerBotWelcomeNotification(
        `Recorded card swipe: $${Math.abs(raw.amount)} spent at '${raw.source}'. Checked against active budget limit thresholds.`,
      );
    } catch (error) {
      console.error('Failed to add expense', error);
    }
  };

  const handleDeleteExpense = async (id: string) => {
    if (!currentUser) return;
    try {
      await deleteExpense(currentUser.id, id);
      const fresh = await refreshTransactions(currentUser, getCategoryName);
      if (fresh) {
        setIncomes(fresh.incomes);
        setExpenses(fresh.expenses);
        setBudgets(fresh.budgets);
      }
    } catch (error) {
      console.error('Failed to delete expense', error);
    }
  };

  const handleAddBudget = async (raw: {
    name: string;
    category: string;
    limit: number;
    alertThreshold: number;
    isRecurring: boolean;
    onTrackStatus: 'On Track' | 'At Risk' | 'Growing' | 'Completed';
    note: string;
  }) => {
    if (!currentUser) return;
    const categoryId = await ensureCategory(raw.category);
    if (!categoryId) return;

    const now = new Date();
    const payload = {
      userId: currentUser.id,
      amount: raw.limit,
      comment: raw.note,
      categoryId,
      year: now.getFullYear(),
      month: now.getMonth() + 1,
    };

    try {
      const fresh = await createBudget(payload);
      setBudgets((prev) => {
        const next = prev.filter((b) => b.category.toLowerCase() !== fresh.category.toLowerCase());
        return [...next, fresh];
      });
      triggerBotWelcomeNotification(
        `Established a new capping ceiling for '${fresh.name}'. Monthly limit of $${Number(fresh.limit).toLocaleString()} registered.`,
      );
    } catch (error) {
      console.error('Failed to create budget', error);
    }
  };

  const handleDeleteBudget = async (id: string) => {
    if (!currentUser) return;
    try {
      await deleteBudget(currentUser.id, id);
      setBudgets((prev) => prev.filter((b) => b.id !== id));
    } catch (error) {
      console.error('Failed to delete budget', error);
    }
  };

  // Co-Pilot Chat triggers (mock AI; unchanged behavior)
  const handleSendMessage = (text: string) => {
    const userMsg: ChatMessage = {
      id: `msg-user-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setChatMessages((prev) => [...prev, userMsg]);

    setTimeout(() => {
      let responseText =
        "Checking your ledger to process request... Let me know if you would like me to adjust your budget ceilings.";
      const cleanInput = text.toLowerCase();

      if (cleanInput.includes("food") || cleanInput.includes("at risk")) {
        const foodBud = budgets.find((b) => b.category.toLowerCase() === 'food');
        if (foodBud) {
          const percentUsed = Math.round((foodBud.spent / foodBud.limit) * 100);
          responseText = `Checking your Food budget... You spent $${foodBud.spent.toFixed(2)} out of your $${foodBud.limit.toFixed(2)} limit (${percentUsed}%). If you cut dining out for the next 4 days, you have a 92% probability of finishing the month safe.`;
        } else {
          responseText =
            "You don't have an active 'Food & Dining' budget created yet. Would you like me to set an automated $800.00 limits cap?";
        }
      } else if (cleanInput.includes("subscription") || cleanInput.includes("cancel") || cleanInput.includes("save")) {
        responseText =
          "Analyzing silent subscriptions... I discovered 3 underutilized accounts: Premium Stream Plus ($14.99), Daily Fitness Online ($29.00), and Vintage Wine Club ($40.01). Cancelling these inactive plans will instantly lock in $84.00/mo ($1,008/yr) in savings.";
      } else if (cleanInput.includes("optimize") || cleanInput.includes("coffee")) {
        responseText =
          "Optimal Budget Recommendation:\n• Trim 'Coffee & Snacks' by $40.00.\n• Bolster 'Grocery Limit' by $100.00 to offset eating out.\nThis decreases grocery volatility according to past week metrics.";
      } else if (cleanInput.includes("afford") || cleanInput.includes("freelance")) {
        responseText = `Based on your high active savings rate of 66.9% ($8,329.70 remaining cache), you can easily absorb this asset acquisition without breaching any risk parameters. Highly recommended!`;
      } else if (cleanInput.includes("net worth") || cleanInput.includes("assets") || cleanInput.includes("wealth")) {
        responseText = `Your current Net Worth is $${absoluteNetWorth.toLocaleString('en-US', { minimumFractionDigits: 2 })}. Your investment assets (Roth IRA & Brokerage) are experiencing a solid +8.1% timeline gain. Keep investing $500 monthly to reach $100K soon!`;
      }

      const botMsg: ChatMessage = {
        id: `msg-ai-${Date.now()}`,
        sender: 'ai',
        text: responseText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setChatMessages((prev) => [...prev, botMsg]);
    }, 850);
  };

  const triggerBotWelcomeNotification = (text: string) => {
    setTimeout(() => {
      setChatMessages((prev) => [...prev, {
        id: `msg-ai-${Date.now()}`,
        sender: 'ai',
        text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }]);
    }, 500);
  };

  const getHeaderPlaceholder = () => {
    switch (activeTab) {
      case 'insights': return "Ask FinSight AI about subscriptions, savings, or optimization...";
      case 'income': return "Search paycheck deposits, bonuses or consulting income...";
      case 'expenses': return "Search merchants, grocery targets or monthly bills...";
      case 'budgets': return "Filter budget categories or risk alerts...";
      case 'assets': return "Search high-yield holdings, IRAs or auto loans...";
      default: return "Search transactions, budgets or insights...";
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#f7f1de] flex items-center justify-center">
        <p className="text-sm font-bold text-[#804e22]">Loading FinSight...</p>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <AuthScreen
        onLogin={handleLogin}
        onLoginUser={loginUser}
        onSignUpUser={signUpUser}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f1de] flex flex-col md:flex-row antialiased">
      {/* Sidebar navigation */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main app panel */}
      <main className="flex-1 md:pl-[72px] flex flex-col min-h-screen">
        {/* Universal Top Header */}
        <Header
          title={activeTab}
          searchPlaceholder={getHeaderPlaceholder()}
          onLogout={handleLogout}
        />

        {/* Dynamic Inner Workspace Panel viewport */}
        <div className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto pb-24 md:pb-12">
          {activeTab === 'dashboard' && (
            <Overview
              incomeTotal={totalIncomeCount}
              expensesTotal={totalExpenseCount}
              remainingBudget={remainingCashBalance}
              savingsRate={currentSavingsPercent}
              recentExpenses={expenses.slice(0, 3)}
              recentIncomes={incomes.slice(0, 3)}
              budgets={budgets}
              onNavigate={(tab) => {
                setActiveTab(tab);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onAskAI={(p) => {
                handleSendMessage(p);
              }}
            />
          )}

          {activeTab === 'expenses' && (
            <ExpensesDashboard
              expenses={expenses}
              onAddExpense={handleAddExpense}
              onDeleteExpense={handleDeleteExpense}
            />
          )}

          {activeTab === 'insights' && (
            <SpendingAnalysis
              expenses={expenses}
              budgets={budgets}
              messages={chatMessages}
              onSendMessage={handleSendMessage}
              potentialSavings={potentialSavings}
              optimizations={budgetOptimizations}
              incomeTotal={totalIncomeCount}
              onNavigate={(tab) => {
                setActiveTab(tab);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {activeTab === 'income' && (
            <IncomeDashboard
              incomes={incomes}
              onAddIncome={handleAddIncome}
              onDeleteIncome={handleDeleteIncome}
            />
          )}

          {activeTab === 'budgets' && (
            <BudgetsOverview
              budgets={budgets}
              expenses={expenses}
              onAddBudget={handleAddBudget}
              onDeleteBudget={handleDeleteBudget}
              onTriggerCreateModal={() => setIsCreateBudgetModalOpen(true)}
            />
          )}

          {activeTab === 'assets' && (
            <AssetsDashboard assetHistory={assetHistory} />
          )}
        </div>
      </main>

      {/* Modal overlays */}
      {isCreateBudgetModalOpen && (
        <CreateBudgetModal
          onClose={() => setIsCreateBudgetModalOpen(false)}
          onSubmit={handleAddBudget}
          incomeTotal={totalIncomeCount}
        />
      )}
    </div>
  );
}
