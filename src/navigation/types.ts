import { PayTagQRPayload } from '../types/payment.types';
import { UserRole } from '../types/auth.types';
import { TokenSymbol } from '../types/blockchain.types';
import { Transaction } from '../types/transaction.types';
import { Notification } from '../store/slices/notificationSlice';

export type RootStackParamList = {
  Onboarding: undefined;
  Auth: undefined;
  MerchantApp: undefined;
  CustomerApp: undefined;
};

export type AuthStackParamList = {
  Welcome: undefined;
  RoleSelect: undefined;
  WalletSetup: { role: UserRole };
  MerchantSetup: undefined;
};

export type MerchantTabParamList = {
  Home: undefined;
  Dashboard: undefined;
  Wallet: undefined;
  Transactions: undefined;
  Settings: undefined;
};

export type MerchantStackParamList = {
  MerchantTabs: undefined;
  CreateInvoice: undefined;
  QRDisplay: { invoiceId: string };
  Notifications: undefined;
  BackupWallet: undefined;
  TransactionDetails: { transaction: Transaction };
  NotificationDetails: { notification: Notification };
};

export type CustomerStackParamList = {
  CustomerTabs: undefined;
  Home: undefined;
  Scan: undefined;
  Transactions: undefined;
  Settings: undefined;
  PaymentReview: { qrPayload: PayTagQRPayload };
  CustomerPaymentSuccess: { transactionId: string; route?: string };
  CustomerNotifications: undefined;
  CustomerTransactions: undefined;
  CustomerSettings: undefined;
  CustomerBackupWallet: undefined;
  CustomerTransactionDetails: { transaction: Transaction };
  CustomerNotificationDetails: { notification: Notification };
};
