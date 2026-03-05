import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Get all transactions
  app.get(api.transactions.list.path, async (req, res) => {
    try {
      const allTransactions = await storage.getTransactions();
      res.json(allTransactions);
    } catch (err) {
      console.error("Error fetching transactions:", err);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get a single transaction by ID
  app.get(api.transactions.get.path, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid ID" });
      }
      
      const transaction = await storage.getTransaction(id);
      if (!transaction) {
        return res.status(404).json({ message: "Transaction not found" });
      }
      res.json(transaction);
    } catch (err) {
      console.error("Error fetching transaction:", err);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Create a new transaction
  app.post(api.transactions.create.path, async (req, res) => {
    try {
      // Basic validation parsing
      const input = api.transactions.create.input.parse(req.body);
      
      // Assume success instantly for the mock
      // In a real app we would integrate with an actual bank API or Stripe here
      // Since the request is to "simulate" a seamless experience with no OTP
      const transactionToCreate = {
        ...input,
        status: "completed", // Auto-complete for our demo purpose
      };
      
      const createdTransaction = await storage.createTransaction(transactionToCreate);
      
      // 201 Created
      res.status(201).json(createdTransaction);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      console.error("Error creating transaction:", err);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Optional: Add seed data function
  async function seedDatabase() {
    try {
      const existingItems = await storage.getTransactions();
      if (existingItems.length === 0) {
        console.log("Seeding database with initial transactions...");
        await storage.createTransaction({
          amount: 15000, // R150.00
          currency: "ZAR",
          paymentMethod: "card",
          status: "completed",
          cardNumber: "**** **** **** 1234"
        });
        await storage.createTransaction({
          amount: 250000, // R2500.00
          currency: "ZAR",
          paymentMethod: "fnb",
          status: "completed"
        });
        await storage.createTransaction({
          amount: 5000, // R50.00
          currency: "ZAR",
          paymentMethod: "capitec",
          status: "pending"
        });
        console.log("Database seeded successfully");
      }
    } catch (err) {
      console.error("Error seeding database:", err);
    }
  }

  // Seed on startup
  seedDatabase().catch(console.error);

  return httpServer;
}
