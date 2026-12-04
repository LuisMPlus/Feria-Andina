import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from './index';

/**
 * Hook tipado para despachar acciones y thunks del store de Redux.
 */
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();

/**
 * Hook tipado para leer el estado global de Redux.
 */
export const useAppSelector = useSelector.withTypes<RootState>();
