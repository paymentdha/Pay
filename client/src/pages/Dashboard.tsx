import { useTransactions } from "@/hooks/use-transactions";
import { Navigation } from "@/components/Navigation";
import { format } from "date-fns";
import { 
  ArrowDownLeft, 
  ArrowUpRight, 
  CreditCard, 
  Building2, 
  CheckCircle2, 
  Clock, 
  XCircle,
  Search
} from "lucide-react";

export default function Dashboard() {
  const { data: transactions, isLoading } = useTransactions();

  const getMethodIcon = (method: string) => {
    if (method === 'card') return <CreditCard className="w-4 h-4" />;
    return <Building2 className="w-4 h-4" />;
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
        <header className="mb-8">
          <h1 className="text-3xl font-display font-bold text-foreground">Transactions</h1>
          <p className="text-muted-foreground mt-1">Monitor and manage your payment gateway activity.</p>
        </header>

        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="gateway-card p-6">
            <p className="text-sm font-medium text-muted-foreground mb-1">Total Processed</p>
            <h3 className="text-2xl font-display font-bold text-foreground">
              R {(totalVolume / 100).toFixed(2)}
            </h3>
          </div>
          <div className="gateway-card p-6">
            <p className="text-sm font-medium text-muted-foreground mb-1">Transactions</p>
            <h3 className="text-2xl font-display font-bold text-foreground">
              {totalCount}
            </h3>
          </div>
          <div className="gateway-card p-6 bg-primary/5 border-primary/10">
            <p className="text-sm font-medium text-primary/80 mb-1">Gateway Status</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </span>
              <h3 className="text-lg font-medium text-emerald-600 dark:text-emerald-400">
                Operational
              </h3>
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
                  transactions?.map((tx) => (
                    <tr key={tx.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                            {getMethodIcon(tx.paymentMethod)}
                          </div>
                          <div>
                            <p className="font-medium text-foreground">{getMethodName(tx.paymentMethod)}</p>
                            <p className="text-xs text-muted-foreground font-mono mt-0.5">
                              {tx.cardNumber ? `•••• ${tx.cardNumber.slice(-4)}` : `TXN-${tx.id.toString().padStart(6, '0')}`}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-medium text-foreground">
                          R {(tx.amount / 100).toFixed(2)}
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
