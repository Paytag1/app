import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { setUser, setMerchantConfig, setWalletCreated, logout, setLoading, setError } from '../store/slices/authSlice';
import { clearWallet } from '../store/slices/walletSlice';
import { PayTagUser, MerchantConfig } from '../types/auth.types';

export const useAuth = () => {
  const dispatch = useDispatch();
  const { user, merchantConfig, isWalletCreated, isLoading, error } = useSelector(
    (state: RootState) => state.auth,
  );

  const performLogout = () => {
    dispatch(logout());
    dispatch(clearWallet());
  };

  return {
    user,
    merchantConfig,
    isWalletCreated,
    isLoading,
    error,
    isAuthenticated: !!user && isWalletCreated,
    isMerchant: user?.role === 'merchant',
    isCustomer: user?.role === 'customer',
    logout: performLogout,
    setLoading: (loading: boolean) => dispatch(setLoading(loading)),
    setError: (err: string | null) => dispatch(setError(err)),
  };
};
