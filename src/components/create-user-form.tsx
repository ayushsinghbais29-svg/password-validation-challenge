import type { CSSProperties, Dispatch, SetStateAction } from 'react';
import { useState } from 'react';

interface CreateUserFormProps {
  setUserWasCreated: Dispatch<SetStateAction<boolean>>;
}

// Password validation criteria
const PASSWORD_CRITERIA = {
  minLength: 'Password must be at least 10 characters long',
  maxLength: 'Password must be at most 24 characters long',
  noSpaces: 'Password cannot contain spaces',
  hasNumber: 'Password must contain at least one number',
  hasUppercase: 'Password must contain at least one uppercase letter',
  hasLowercase: 'Password must contain at least one lowercase letter',
};

// API error messages
const ERROR_MESSAGES = {
  generic: 'Something went wrong, please try again.',
  weakPassword: 'Sorry, the entered password is not allowed, please try a different one.',
  unauthorized: 'Not authenticated to access this resource.',
};

function validatePassword(password: string): string[] {
  const errors: string[] = [];

  if (password.length < 10) {
    errors.push(PASSWORD_CRITERIA.minLength);
  }
  if (password.length > 24) {
    errors.push(PASSWORD_CRITERIA.maxLength);
  }
  if (password.includes(' ')) {
    errors.push(PASSWORD_CRITERIA.noSpaces);
  }
  if (!/\d/.test(password)) {
    errors.push(PASSWORD_CRITERIA.hasNumber);
  }
  if (!/[A-Z]/.test(password)) {
    errors.push(PASSWORD_CRITERIA.hasUppercase);
  }
  if (!/[a-z]/.test(password)) {
    errors.push(PASSWORD_CRITERIA.hasLowercase);
  }

  return errors;
}

function CreateUserForm({ setUserWasCreated }: CreateUserFormProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [apiError, setApiError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const passwordValidationErrors = validatePassword(password);
  const isPasswordValid = passwordValidationErrors.length === 0;
  const isFormValid = username.trim() !== '' && isPasswordValid;

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
    setValidationErrors([]);
    setApiError('');
  };

  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUsername(e.target.value);
    setApiError('');
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Reset error messages on resubmit
    setValidationErrors([]);
    setApiError('');

    // Client-side validation
    if (!username.trim()) {
      setValidationErrors(['Username is required']);
      return;
    }

    if (!isPasswordValid) {
      setValidationErrors(passwordValidationErrors);
      return;
    }

    // Make API request
    setIsLoading(true);

    try {
      // Get the token from the URL or environment
      // This assumes the token is available in the page context
      const token = (window as any).challengeToken || '';

      const response = await fetch(
        'https://api.challenge.hennge.com/password-validation-challenge-api/001/challenge-signup',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            username,
            password,
          }),
        }
      );

      if (response.ok) {
        // Success - trigger the success state in parent component
        setUserWasCreated(true);
      } else if (response.status === 401 || response.status === 403) {
        setApiError(ERROR_MESSAGES.unauthorized);
      } else if (response.status === 400) {
        // Check if it's a weak password error
        const errorData = await response.json();
        if (errorData.code === 'WEAK_PASSWORD' || errorData.message?.includes('password')) {
          setApiError(ERROR_MESSAGES.weakPassword);
        } else {
          setApiError(ERROR_MESSAGES.generic);
        }
      } else if (response.status === 500) {
        setApiError(ERROR_MESSAGES.generic);
      } else {
        setApiError(ERROR_MESSAGES.generic);
      }
    } catch (error) {
      setApiError(ERROR_MESSAGES.generic);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={formWrapper}>
      <form style={form} onSubmit={handleSubmit}>
        <label htmlFor="username" style={formLabel}>
          Username
        </label>
        <input
          id="username"
          type="text"
          style={formInput}
          value={username}
          onChange={handleUsernameChange}
          aria-invalid={!!apiError && !isFormValid}
          disabled={isLoading}
        />

        <label htmlFor="password" style={formLabel}>
          Password
        </label>
        <input
          id="password"
          type="password"
          style={formInput}
          value={password}
          onChange={handlePasswordChange}
          aria-invalid={passwordValidationErrors.length > 0}
          disabled={isLoading}
        />

        {/* Client-side validation errors */}
        {passwordValidationErrors.length > 0 && (
          <div style={validationErrorsContainer}>
            <ul style={errorList}>
              {passwordValidationErrors.map((error) => (
                <li key={error} style={errorListItem}>
                  {error}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* API error messages */}
        {apiError && (
          <div style={apiErrorContainer}>
            <p style={apiErrorText}>{apiError}</p>
          </div>
        )}

        <button
          type="submit"
          style={{...formButton, opacity: isLoading || !isFormValid ? 0.6 : 1, cursor: isLoading || !isFormValid ? 'not-allowed' : 'pointer'}}
          disabled={isLoading || !isFormValid}
        >
          {isLoading ? 'Creating...' : 'Create User'}
        </button>
      </form>
    </div>
  );
}

export { CreateUserForm };

const formWrapper: CSSProperties = {
  maxWidth: '500px',
  width: '80%',
  backgroundColor: '#efeef5',
  padding: '24px',
  borderRadius: '8px',
  margin: 'auto',
};

const form: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
};

const formLabel: CSSProperties = {
  fontWeight: 700,
};

const formInput: CSSProperties = {
  outline: 'none',
  padding: '8px 16px',
  height: '40px',
  fontSize: '14px',
  backgroundColor: '#f8f7fa',
  border: '1px solid rgba(0, 0, 0, 0.12)',
  borderRadius: '4px',
};

const formButton: CSSProperties = {
  outline: 'none',
  borderRadius: '4px',
  border: '1px solid rgba(0, 0, 0, 0.12)',
  backgroundColor: '#7135d2',
  color: 'white',
  fontSize: '16px',
  fontWeight: 500,
  height: '40px',
  padding: '0 8px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginTop: '8px',
  alignSelf: 'flex-end',
  cursor: 'pointer',
};

const validationErrorsContainer: CSSProperties = {
  marginTop: '8px',
  padding: '12px',
  backgroundColor: '#fef2f2',
  borderRadius: '4px',
  border: '1px solid #fca5a5',
};

const errorList: CSSProperties = {
  margin: 0,
  paddingLeft: '20px',
  color: '#dc2626',
  fontSize: '14px',
};

const errorListItem: CSSProperties = {
  marginBottom: '4px',
};

const apiErrorContainer: CSSProperties = {
  marginTop: '8px',
  padding: '12px',
  backgroundColor: '#fee2e2',
  borderRadius: '4px',
  border: '1px solid #fecaca',
};

const apiErrorText: CSSProperties = {
  margin: 0,
  color: '#991b1b',
  fontSize: '14px',
  fontWeight: 500,
};
