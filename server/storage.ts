import { db } from "./db";
import {
  transactions,
  type CreateTransactionRequest,
  type TransactionResponse
} from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  getTransactions(): Promise<TransactionResponse[]>;
  getTransaction(id: number): Promise<TransactionResponse | undefined>;
  createTransaction(transaction: CreateTransactionRequest): Promise<TransactionResponse>;
}

export class DatabaseStorage implements IStorage {
  async getTransactions(): Promise<TransactionResponse[]> {
    return await db.select().from(transactions).orderBy(transactions.createdAt);
  }

  async getTransaction(id: number): Promise<TransactionResponse | undefined> {
    const [transaction] = await db.select().from(transactions).where(eq(transactions.id, id));
    return transaction;
  }

  async createTransaction(insertTransaction: CreateTransactionRequest): Promise<TransactionResponse> {
    const [transaction] = await db.insert(transactions).values(insertTransaction).returning();
    return transaction;
  }
}

export const storage = new DatabaseStorage();
