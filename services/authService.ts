


import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  reauthenticateWithCredential,
  EmailAuthProvider,
  updatePassword
} from "firebase/auth";
import { auth } from './firebase';
import type { User, UserCredentials } from '../types';

export const authService = {
  register: async (credentials: UserCredentials): Promise<User> => {
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        credentials.email,
        credentials.password
      );
      const { uid, email } = userCredential.user;
      return { uid, email: email || '' };
    } catch (error) {
      // FIX: The imported `AuthError` type was causing compilation issues. Cast to a generic error object with expected properties.
      const authError = error as { message: string };
      throw new Error(authError.message || 'Failed to register.');
    }
  },

  login: async (credentials: UserCredentials): Promise<User> => {
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        credentials.email,
        credentials.password
      );
      const { uid, email } = userCredential.user;
      return { uid, email: email || '' };
    } catch (error) {
      // FIX: The imported `AuthError` type was causing compilation issues. Cast to a generic error object with expected properties.
      const authError = error as { code: string; message: string };
      if (['auth/wrong-password', 'auth/user-not-found', 'auth/invalid-credential'].includes(authError.code)) {
        throw new Error('Invalid email or password.');
      }
      throw new Error(authError.message || 'Failed to login.');
    }
  },

  logout: async (): Promise<void> => {
    try {
      await signOut(auth);
    } catch (error) {
      // FIX: The imported `AuthError` type was causing compilation issues. Cast to a generic error object with expected properties.
      const authError = error as { message: string };
      throw new Error(authError.message || 'Failed to logout.');
    }
  },

  changePassword: async (currentPassword: string, newPassword: string): Promise<void> => {
    const user = auth.currentUser;
    if (!user || !user.email) {
      throw new Error("No user is currently signed in.");
    }
    
    try {
      // Re-authenticate the user for security
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);
      
      // If re-authentication is successful, update the password
      await updatePassword(user, newPassword);
    } catch (error) {
      // FIX: The imported `AuthError` type was causing compilation issues. Cast to a generic error object with expected properties.
      const authError = error as { code: string; message: string };
      if (authError.code === 'auth/wrong-password') {
        throw new Error('Your current password is incorrect.');
      }
      console.error("Password change error:", error);
      throw new Error(authError.message || 'Failed to change password.');
    }
  },
};
