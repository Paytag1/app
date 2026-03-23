import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import {
  createInvoiceStart, setInvoice, updateInvoiceStatus,
  setExecution, setTransactionId, resetPayment, setPaymentError,
} from '../store/slices/paymentSlice';
import { PayTagInvoice, PaymentExecution, PaymentStatus } from '../types/payment.types';

export const usePayment = () => {
  const dispatch = useDispatch();
  const { currentInvoice, currentExecution, isLoading, error } = useSelector(
    (state: RootState) => state.payment,
  );

  return {
    currentInvoice,
    currentExecution,
    isLoading,
    error,
    startInvoiceCreation: () => dispatch(createInvoiceStart()),
    setInvoice: (invoice: PayTagInvoice) => dispatch(setInvoice(invoice)),
    updateStatus: (status: PaymentStatus) => dispatch(updateInvoiceStatus(status)),
    setExecution: (execution: PaymentExecution) => dispatch(setExecution(execution)),
    setTransactionId: (txId: string) => dispatch(setTransactionId(txId)),
    clearPayment: () => dispatch(resetPayment()),
    setError: (err: string | null) => dispatch(setPaymentError(err)),
  };
};
