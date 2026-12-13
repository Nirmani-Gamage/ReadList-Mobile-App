import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Text, View } from 'react-native';

import { Card } from '../../../components/Card';
import { FormScreen } from '../../../components/FormScreen';
import { PrimaryButton } from '../../../components/PrimaryButton';
import { TextField } from '../../../components/TextField';
import { TextLink } from '../../../components/TextLink';
import type { AuthScreenProps } from '../../../navigation/types';
import { useAppTheme } from '../../../theme/useAppTheme';
import { useLoginMutation } from '../authApi';
import { getAuthErrorMessage } from '../authErrors';
import { AuthBrand } from '../components/AuthBrand';
import { DemoHint } from '../components/DemoHint';
import { loginSchema, type LoginForm } from '../validation';
import { makeAuthScreenStyles } from './authScreenStyles';

export function LoginScreen({ navigation }: AuthScreenProps<'Login'>) {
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
      <AuthBrand tagline="Discover your next favourite book" />

      <Card style={styles.card}>
        <Text style={styles.cardTitle} accessibilityRole="header">
          Welcome back
        </Text>
        <Text style={styles.cardSubtitle}>Sign in to ReadList</Text>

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
      </Card>

      <View style={styles.links}>
        <TextLink title="No account? Create one" onPress={() => navigation.navigate('Register')} testID="go-to-register" />
      </View>
      <DemoHint />
    </FormScreen>
  );
}
