import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { PaymentState, PayTagInvoice, PaymentExecution, PaymentStatus } from '../../types/payment.types';

const initialState: PaymentState = {
  currentInvoice: null,
  currentExecution: null,
  isLoading: false,
  error: null,
};

const paymentSlice = createSlice({
  name: 'payment',
  initialState,
  reducers: {
    createInvoiceStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    setInvoice: (state, action: PayloadAction<PayTagInvoice>) => {
      state.currentInvoice = action.payload;
      state.isLoading = false;
    },
    updateInvoiceStatus: (state, action: PayloadAction<PaymentStatus>) => {
      if (state.currentInvoice) {
        state.currentInvoice.status = action.payload;
      }
    },
    setExecution: (state, action: PayloadAction<PaymentExecution>) => {
      state.currentExecution = action.payload;
    },
    setTransactionId: (state, action: PayloadAction<string>) => {
      if (state.currentExecution) {
        state.currentExecution.transactionId = action.payload;
      }
    },
    resetPayment: (state) => {
      state.currentInvoice = null;
      state.currentExecution = null;
      state.isLoading = false;
      state.error = null;
    },
    setPaymentError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      state.isLoading = false;
    },
  },
});

export const {
  createInvoiceStart, setInvoice, updateInvoiceStatus,
  setExecution, setTransactionId, resetPayment, setPaymentError,
} = paymentSlice.actions;
export default paymentSlice.reducer;
