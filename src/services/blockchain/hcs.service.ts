import {
  TopicCreateTransaction,
  TopicMessageSubmitTransaction,
} from '@hashgraph/sdk';
import { HederaService } from './hedera.service';
import { MirrorNodeService } from './mirrorNode.service';
import { HCSMessage, HCSMessageType } from '../../types/hcs.types';
import { MerchantConfig } from '../../types/auth.types';
import { PayTagInvoice, PaymentExecution } from '../../types/payment.types';

/**
 * Create a new HCS topic for a merchant.
 */
const createTopic = async (memo?: string): Promise<string> => {
  const client = await HederaService.getOperatorClient();

  const tx = new TopicCreateTransaction();
  if (memo) {
    tx.setTopicMemo(memo);
  }

  const response = await tx.execute(client);
  const receipt = await response.getReceipt(client);

  if (!receipt.topicId) {
    throw new Error('Failed to create HCS topic — no topic ID returned');
  }

  return receipt.topicId.toString();
};

/**
 * Publish a JSON message to an HCS topic.
 */
const publishMessage = async (topicId: string, message: HCSMessage): Promise<number> => {
  const client = await HederaService.getOperatorClient();

  const messageBytes = Buffer.from(JSON.stringify(message), 'utf-8');

  const tx = new TopicMessageSubmitTransaction()
    .setTopicId(topicId)
    .setMessage(messageBytes);

  const response = await tx.execute(client);
  const receipt = await response.getReceipt(client);

  return receipt.topicSequenceNumber?.toNumber() ?? 0;
};

/**
 * Publish a MERCHANT_CONFIG message.
 */
const publishMerchantConfig = async (topicId: string, config: MerchantConfig): Promise<number> => {
  const message: HCSMessage = {
    type: 'MERCHANT_CONFIG',
    timestamp: new Date().toISOString(),
    data: {
      businessName: config.businessName,
      category: config.category,
      desiredToken: config.desiredToken,
      slippageBps: config.slippageBps,
      invoiceExpirySeconds: config.invoiceExpirySeconds,
      hashnsName: config.hashnsName,
    },
  };

  return await publishMessage(topicId, message);
};

/**
 * Publish an INVOICE message.
 */
const publishInvoice = async (topicId: string, invoice: PayTagInvoice): Promise<number> => {
  const message: HCSMessage = {
    type: 'INVOICE',
    timestamp: new Date().toISOString(),
    data: {
      invoiceId: invoice.id,
      merchantAccountId: invoice.merchantAccountId,
      merchantName: invoice.merchantName,
      desiredToken: invoice.desiredToken,
      fiatAmount: invoice.fiatAmount,
      cryptoAmount: invoice.cryptoAmount,
      expiresAt: invoice.expiresAt,
      note: invoice.note,
    },
  };

  return await publishMessage(topicId, message);
};

/**
 * Publish a PAYMENT_RECEIPT message.
 */
const publishPaymentReceipt = async (topicId: string, execution: PaymentExecution): Promise<number> => {
  const message: HCSMessage = {
    type: 'PAYMENT_RECEIPT',
    timestamp: new Date().toISOString(),
    data: {
      invoiceId: execution.invoiceId,
      route: execution.route,
      customerToken: execution.customerToken,
      merchantToken: execution.merchantToken,
      customerAmount: execution.customerAmount,
      merchantAmount: execution.merchantAmount,
      transactionId: execution.transactionId,
    },
  };

  return await publishMessage(topicId, message);
};

/**
 * Read messages from an HCS topic via Mirror Node.
 */
const getMessages = async (
  topicId: string,
  afterSequence?: number,
): Promise<HCSMessage[]> => {
  const rawMessages = await MirrorNodeService.getTopicMessages(topicId, {
    sequenceNumber: afterSequence,
    order: 'asc',
  });

  return rawMessages.map((msg) => {
    try {
      const decoded = Buffer.from(msg.message, 'base64').toString('utf-8');
      const parsed = JSON.parse(decoded) as HCSMessage;
      parsed.sequenceNumber = msg.sequence_number;
      return parsed;
    } catch {
      return {
        type: 'MERCHANT_CONFIG' as HCSMessageType,
        timestamp: msg.consensus_timestamp,
        data: { raw: msg.message },
        sequenceNumber: msg.sequence_number,
      };
    }
  });
};

export const HCSService = {
  createTopic,
  publishMessage,
  publishMerchantConfig,
  publishInvoice,
  publishPaymentReceipt,
  getMessages,
};
