import {
  ContractExecuteTransaction, ContractId, ContractFunctionParameters,
  AccountAllowanceApproveTransaction, TokenId, Hbar,
} from '@hashgraph/sdk';
import { SAUCERSWAP_CONFIG } from '../../config/hedera.config';
import { TokenSymbol, HEDERA_TOKEN_IDS } from '../../types/blockchain.types';
import { SwapQuote } from '../../types/payment.types';
import { TOKENS } from '../../config/tokens.config';
import { HederaService } from './hedera.service';

/** Convert a Hedera entity ID (token or account, shard.realm.num) to a 20-byte EVM address */
function hederaIdToEvmAddress(hederaId: string): string {
  const num = parseInt(hederaId.split('.').pop()!);
  return '0x' + num.toString(16).padStart(40, '0');
}

/**
 * Get a swap quote from SaucerSwap V2 API.
 * Falls back to a price-based calculated quote if API is unavailable.
 */
const getQuote = async (
  inputToken: TokenSymbol,
  outputToken: TokenSymbol,
  outputAmount: string,
  inputPriceUsd: number,
  outputPriceUsd: number,
): Promise<SwapQuote> => {
  const outputDecimals = TOKENS[outputToken].decimals;
  const inputDecimals  = TOKENS[inputToken].decimals;

  // API expects amounts in smallest token units
  const outputAmountUnits = Math.floor(parseFloat(outputAmount) * Math.pow(10, outputDecimals));

  const inputTokenId  = inputToken  === 'HBAR' ? 'HBAR' : HEDERA_TOKEN_IDS.testnet[inputToken];
  const outputTokenId = outputToken === 'HBAR' ? 'HBAR' : HEDERA_TOKEN_IDS.testnet[outputToken];

  try {
    const response = await fetch(
      `${SAUCERSWAP_CONFIG.apiUrl}/v2/swap/quote?` +
        `tokenIn=${inputTokenId}&tokenOut=${outputTokenId}&amountOut=${outputAmountUnits}&slippage=50`,
    );

    if (response.ok) {
      const data = await response.json();
      // Convert amountIn from smallest units back to human-readable
      const inputAmountHuman = (parseInt(data.amountIn) / Math.pow(10, inputDecimals)).toFixed(inputDecimals);
      return {
        inputToken,
        outputToken,
        inputAmount: inputAmountHuman,
        outputAmount,
        priceImpact: data.priceImpact ?? 0.1,
        route: data.route || [inputTokenId, outputTokenId],
        expiresAt: new Date(Date.now() + 30000).toISOString(),
      };
    }
  } catch (error) {
    console.warn('SaucerSwap API unavailable, using calculated quote:', error);
  }

  // Fallback: calculate from USD prices with 1% slippage buffer
  const outputAmountNum = parseFloat(outputAmount);
  const outputValueUsd  = outputAmountNum * outputPriceUsd;
  const inputAmountNum  = inputPriceUsd > 0 ? outputValueUsd / inputPriceUsd : 0;
  const inputWithSlippage = inputAmountNum * 1.01;

  return {
    inputToken,
    outputToken,
    inputAmount: inputWithSlippage.toFixed(inputDecimals),
    outputAmount,
    priceImpact: 0.5,
    route: [inputTokenId, outputTokenId],
    expiresAt: new Date(Date.now() + 30000).toISOString(),
  };
};

/**
 * Execute a real swap via SaucerSwap V2 router (ContractExecuteTransaction).
 * Routes:
 *   HBAR  → Token  — swapExactETHForTokens
 *   Token → HBAR   — approveAllowance + swapExactTokensForETH
 *   Token → Token  — approveAllowance + swapExactTokensForTokens
 */
const executeSwapAndTransfer = async (
  quote: SwapQuote,
  recipientAccountId: string,
): Promise<string> => {
  const client   = await HederaService.getOperatorClient();
  const deadline = Math.floor(Date.now() / 1000) + 1200; // 20-minute deadline
  const recipientEvmAddress = hederaIdToEvmAddress(recipientAccountId);

  if (quote.inputToken === 'HBAR') {
    // ── HBAR → Token ──────────────────────────────────────────────────────────
    const outputDecimals  = TOKENS[quote.outputToken].decimals;
    const amountOutMin    = Math.floor(parseFloat(quote.outputAmount) * 0.99 * Math.pow(10, outputDecimals));
    const whbarAddr       = hederaIdToEvmAddress(SAUCERSWAP_CONFIG.whbarTokenId);
    const outputAddr      = hederaIdToEvmAddress(HEDERA_TOKEN_IDS.testnet[quote.outputToken]);

    const tx = new ContractExecuteTransaction()
      .setContractId(ContractId.fromString(SAUCERSWAP_CONFIG.routerAddress))
      .setGas(500000)
      .setFunction(
        'swapExactETHForTokens',
        new ContractFunctionParameters()
          .addUint256(amountOutMin)
          .addAddressArray([whbarAddr, outputAddr])
          .addAddress(recipientEvmAddress)
          .addUint256(deadline),
      )
      .setPayableAmount(Hbar.from(parseFloat(quote.inputAmount)));

    const res     = await tx.execute(client);
    const receipt = await res.getReceipt(client);
    if (receipt.status.toString() !== 'SUCCESS') {
      throw new Error(`Swap failed: ${receipt.status}`);
    }
    return res.transactionId.toString();

  } else if (quote.outputToken === 'HBAR') {
    // ── Token → HBAR ──────────────────────────────────────────────────────────
    const inputTokenId  = HEDERA_TOKEN_IDS.testnet[quote.inputToken];
    const inputDecimals = TOKENS[quote.inputToken].decimals;
    const inputUnits    = Math.floor(parseFloat(quote.inputAmount) * Math.pow(10, inputDecimals));
    const amountOutMin  = Math.floor(parseFloat(quote.outputAmount) * 0.99 * 1e8); // tinybars

    // Approve HTS allowance for the SaucerSwap router
    await (
      await new AccountAllowanceApproveTransaction()
        .approveTokenAllowance(
          TokenId.fromString(inputTokenId),
          client.operatorAccountId!,
          ContractId.fromString(SAUCERSWAP_CONFIG.routerAddress),
          inputUnits,
        )
        .execute(client)
    ).getReceipt(client);

    const inputAddr = hederaIdToEvmAddress(inputTokenId);
    const whbarAddr = hederaIdToEvmAddress(SAUCERSWAP_CONFIG.whbarTokenId);

    const tx = new ContractExecuteTransaction()
      .setContractId(ContractId.fromString(SAUCERSWAP_CONFIG.routerAddress))
      .setGas(500000)
      .setFunction(
        'swapExactTokensForETH',
        new ContractFunctionParameters()
          .addUint256(inputUnits)
          .addUint256(amountOutMin)
          .addAddressArray([inputAddr, whbarAddr])
          .addAddress(recipientEvmAddress)
          .addUint256(deadline),
      );

    const res     = await tx.execute(client);
    const receipt = await res.getReceipt(client);
    if (receipt.status.toString() !== 'SUCCESS') {
      throw new Error(`Swap failed: ${receipt.status}`);
    }
    return res.transactionId.toString();

  } else {
    // ── Token → Token ─────────────────────────────────────────────────────────
    const inputTokenId   = HEDERA_TOKEN_IDS.testnet[quote.inputToken];
    const outputTokenId  = HEDERA_TOKEN_IDS.testnet[quote.outputToken];
    const inputDecimals  = TOKENS[quote.inputToken].decimals;
    const outputDecimals = TOKENS[quote.outputToken].decimals;
    const inputUnits     = Math.floor(parseFloat(quote.inputAmount) * Math.pow(10, inputDecimals));
    const amountOutMin   = Math.floor(parseFloat(quote.outputAmount) * 0.99 * Math.pow(10, outputDecimals));

    // Approve HTS allowance for the SaucerSwap router
    await (
      await new AccountAllowanceApproveTransaction()
        .approveTokenAllowance(
          TokenId.fromString(inputTokenId),
          client.operatorAccountId!,
          ContractId.fromString(SAUCERSWAP_CONFIG.routerAddress),
          inputUnits,
        )
        .execute(client)
    ).getReceipt(client);

    const inputAddr  = hederaIdToEvmAddress(inputTokenId);
    const outputAddr = hederaIdToEvmAddress(outputTokenId);

    const tx = new ContractExecuteTransaction()
      .setContractId(ContractId.fromString(SAUCERSWAP_CONFIG.routerAddress))
      .setGas(500000)
      .setFunction(
        'swapExactTokensForTokens',
        new ContractFunctionParameters()
          .addUint256(inputUnits)
          .addUint256(amountOutMin)
          .addAddressArray([inputAddr, outputAddr])
          .addAddress(recipientEvmAddress)
          .addUint256(deadline),
      );

    const res     = await tx.execute(client);
    const receipt = await res.getReceipt(client);
    if (receipt.status.toString() !== 'SUCCESS') {
      throw new Error(`Swap failed: ${receipt.status}`);
    }
    return res.transactionId.toString();
  }
};

export const SaucerSwapService = {
  getQuote,
  executeSwapAndTransfer,
};
