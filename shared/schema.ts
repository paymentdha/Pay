import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  amount: integer("amount").notNull(), // amount in cents
  currency: text("currency").default("ZAR").notNull(),
  paymentMethod: text("payment_method").notNull(), // e.g., 'card', 'fnb', 'capitec', 'standardbank', 'absa'
  status: text("status").default("pending").notNull(), // 'pending', 'completed', 'failed'
  type: text("type").default("payment").notNull(), // 'payment' or 'payout'
  cardNumber: text("card_number"), // Mock storage for demonstration
  bankAccount: text("bank_account"), // For transfers
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertTransactionSchema = createInsertSchema(transactions).omit({ 
  id: true, 
  createdAt: true 
});

export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;

export type CreateTransactionRequest = InsertTransaction;
export type TransactionResponse = Transaction;
