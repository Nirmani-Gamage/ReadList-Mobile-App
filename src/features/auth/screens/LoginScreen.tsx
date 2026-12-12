import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Text } from 'react-native';

import { FormScreen } from '../../../components/FormScreen';
import { PrimaryButton } from '../../../components/PrimaryButton';
import { TextField } from '../../../components/TextField';
import { TextLink } from '../../../components/TextLink';
import { useAppTheme } from '../../../theme/useAppTheme';
import { useLoginMutation } from '../authApi';
import { getAuthErrorMessage } from '../authErrors';
import { loginSchema, type LoginForm } from '../validation';
import { makeAuthScreenStyles } from './authScreenStyles';

type LoginScreenProps = {
  // Phase 3: replace with typed navigation props
  onGoToRegister: () => void;
};

export function LoginScreen({ onGoToRegister }: LoginScreenProps) {
  const theme = useAppTheme();
  const styles = useMemo(() => makeAuthScreenStyles(theme), [theme]);
  const [login, { isLoading }] = useLoginMutation();
  const [formError, setFormError] = useState<string | null>(null);

  const { control, handleSubmit } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
    mode: 'onTouched',
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      // On success the auth slice stores the session and App switches screens.
      await login(values).unwrap();
    } catch (error) {
      setFormError(getAuthErrorMessage(error, 'Invalid username or password.'));
    }
  });

  return (
    <FormScreen>
      <Text style={styles.title} accessibilityRole="header">
        Welcome back
      </Text>
      <Text style={styles.subtitle}>Sign in to ReadList</Text>

      {formError ? (
        <Text style={styles.formError} accessibilityRole="alert" testID="login-error">
          {formError}
        </Text>
      ) : null}

      <Controller
        control={control}
        name="username"
        render={({ field: { value, onChange, onBlur }, fieldState: { error } }) => (
          <TextField
            label="Username"
            testID="login-username"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={error?.message}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="username"
            textContentType="username"
            returnKeyType="next"
          />
        )}
      />
      <Controller
        control={control}
        name="password"
        render={({ field: { value, onChange, onBlur }, fieldState: { error } }) => (
          <TextField
            label="Password"
            testID="login-password"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={error?.message}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="password"
            textContentType="password"
            returnKeyType="go"
            onSubmitEditing={() => onSubmit()}
          />
        )}
      />

      <PrimaryButton title="Sign in" onPress={onSubmit} loading={isLoading} testID="login-submit" />
      <TextLink title="No account? Create one" onPress={onGoToRegister} testID="go-to-register" />
      <Text style={styles.hint}>Demo account: emilys / emilyspass</Text>
    </FormScreen>
  );
}
