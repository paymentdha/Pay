import { useTransactions, useCreateTransaction } from "@/hooks/use-transactions";
import { Navigation } from "@/components/Navigation";
import { format } from "date-fns";
import { useState } from "react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  ArrowDownLeft, 
  ArrowUpRight, 
  CreditCard, 
  Building2, 
  CheckCircle2, 
  Clock, 
  XCircle,
  Search,
  Wallet,
  ArrowRightLeft
} from "lucide-react";

export default function Dashboard() {
  const { data: transactions, isLoading } = useTransactions();
  const { toast } = useToast();
  const [isTransferring, setIsTransferring] = useState(false);
  const [transferAmount, setTransferAmount] = useState("");
  const [bankAccount, setBankAccount] = useState("");
  const [bankName, setBankName] = useState("FNB");

  const getMethodIcon = (method: string, type: string) => {
    if (type === 'payout') return <ArrowUpRight className="w-4 h-4 text-red-500" />;
    if (method === 'card') return <CreditCard className="w-4 h-4" />;
    return <Building2 className="w-4 h-4" />;
  };

  const handleTransfer = async () => {
    const amountCents = Math.round(parseFloat(transferAmount) * 100);
    if (!amountCents || amountCents <= 0 || !bankAccount) return;

    try {
      setIsTransferring(true);
      await apiRequest("POST", "/api/transfer", {
        amount: amountCents,
        bankAccount,
        bankName
      });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      toast({
        title: "Transfer Initiated",
        description: `R${transferAmount} is being sent to your ${bankName} account.`,
      });
      setTransferAmount("");
      setBankAccount("");
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Transfer Failed",
        description: "Could not process your transfer request.",
      });
    } finally {
      setIsTransferring(false);
    }
  };

  const getMethodName = (method: string) => {
    const map: Record<string, string> = {
      'card': 'Credit/Debit Card',
      'fnb': 'First National Bank',
      'standardbank': 'Standard Bank',
      'capitec': 'Capitec',
      'absa': 'ABSA'
    };
    return map[method] || method;
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="w-3.5 h-3.5" /> Completed
          </span>
        );
      case 'failed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-red-500/10 text-red-600 dark:text-red-400">
            <XCircle className="w-3.5 h-3.5" /> Failed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <Clock className="w-3.5 h-3.5" /> Pending
          </span>
        );
    }
  };

  const totalVolume = transactions?.reduce((acc, curr) => acc + (curr.status === 'completed' ? curr.amount : 0), 0) || 0;
  const totalCount = transactions?.length || 0;

  return (
    <div className="min-h-screen bg-background pb-20 pt-24">
      <Navigation />
      
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">Wallet</h1>
            <p className="text-muted-foreground mt-1">Manage your funds and payouts.</p>
          </div>
          <div className="flex items-center gap-3 p-4 bg-primary/10 rounded-2xl border border-primary/20">
            <Wallet className="w-6 h-6 text-primary" />
            <div>
              <p className="text-xs font-medium text-primary/70 uppercase tracking-wider">Available Balance</p>
              <p className="text-2xl font-display font-bold text-foreground">R {(totalVolume / 100).toFixed(2)}</p>
            </div>
          </div>
        </header>

        {/* Transfer Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          <div className="lg:col-span-2 gateway-card p-6">
            <h3 className="font-semibold text-foreground mb-6 flex items-center gap-2">
              <ArrowRightLeft className="w-5 h-5 text-primary" />
              Transfer to Bank Account
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Amount (ZAR)</label>
                <input 
                  type="number" 
                  value={transferAmount}
                  onChange={(e) => setTransferAmount(e.target.value)}
                  placeholder="0.00"
                  className="gateway-input"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Select Bank</label>
                <select 
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="gateway-input"
                >
                  <option>FNB</option>
                  <option>Capitec</option>
                  <option>Standard Bank</option>
                  <option>ABSA</option>
                </select>
              </div>
              <div className="sm:col-span-2 space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Account Number</label>
                <input 
                  type="text" 
                  value={bankAccount}
                  onChange={(e) => setBankAccount(e.target.value)}
                  placeholder="e.g. 62834920394"
                  className="gateway-input"
                />
              </div>
            </div>
            <button 
              onClick={handleTransfer}
              disabled={isTransferring || !transferAmount || !bankAccount}
              className="w-full sm:w-auto px-8 py-3 bg-foreground text-background rounded-xl font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {isTransferring ? "Processing..." : "Initiate Transfer"}
            </button>
          </div>

          <div className="space-y-4">
            <div className="gateway-card p-6">
              <p className="text-sm font-medium text-muted-foreground mb-1">Total Transactions</p>
              <h3 className="text-2xl font-display font-bold text-foreground">{totalCount}</h3>
            </div>
            <div className="gateway-card p-6 border-emerald-500/20 bg-emerald-500/5">
              <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400 mb-1">System Status</p>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-medium text-emerald-600 dark:text-emerald-400">Live & Secure</span>
              </div>
            </div>
          </div>
        </div>

        {/* Transactions List */}
        <div className="gateway-card overflow-hidden">
          <div className="p-4 border-b border-border/50 flex flex-col sm:flex-row justify-between items-center gap-4">
            <h3 className="font-semibold text-foreground">Recent Activity</h3>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input 
                type="text" 
                placeholder="Search transactions..." 
                className="w-full pl-9 pr-4 py-2 bg-black/5 dark:bg-white/5 border-none rounded-lg text-sm focus:ring-2 focus:ring-primary/20 outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/50 text-muted-foreground font-medium">
                <tr>
                  <th className="px-6 py-3">Transaction</th>
                  <th className="px-6 py-3">Amount</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {isLoading ? (
                  [...Array(5)].map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-6 py-4"><div className="h-10 bg-muted rounded-lg w-32"></div></td>
                      <td className="px-6 py-4"><div className="h-5 bg-muted rounded w-16"></div></td>
                      <td className="px-6 py-4"><div className="h-6 bg-muted rounded-full w-20"></div></td>
                      <td className="px-6 py-4"><div className="h-5 bg-muted rounded w-24"></div></td>
                    </tr>
                  ))
                ) : transactions?.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground">
                      No transactions found.
                    </td>
                  </tr>
                ) : (
                  [...transactions]?.reverse().map((tx) => (
                    <tr key={tx.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${tx.type === 'payout' ? 'bg-red-500/10 text-red-500' : 'bg-primary/10 text-primary'}`}>
                            {getMethodIcon(tx.paymentMethod, tx.type)}
                          </div>
                          <div>
                            <p className="font-medium text-foreground">
                              {tx.type === 'payout' ? `Transfer to ${tx.paymentMethod.toUpperCase()}` : getMethodName(tx.paymentMethod)}
                            </p>
                            <p className="text-xs text-muted-foreground font-mono mt-0.5">
                              {tx.cardNumber ? `•••• ${tx.cardNumber.slice(-4)}` : tx.bankAccount ? `Acc: ••••${tx.bankAccount.slice(-4)}` : `TXN-${tx.id.toString().padStart(6, '0')}`}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`font-medium ${tx.amount < 0 ? 'text-red-500' : 'text-foreground'}`}>
                          {tx.amount < 0 ? '-' : ''}R {(Math.abs(tx.amount) / 100).toFixed(2)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {getStatusBadge(tx.status)}
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">
                        {tx.createdAt ? format(new Date(tx.createdAt), "MMM d, h:mm a") : "Unknown"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
