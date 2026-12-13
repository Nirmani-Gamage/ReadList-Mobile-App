import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert, Text, View, type TextInputProps } from 'react-native';

import { Card } from '../../../components/Card';
import { FormScreen } from '../../../components/FormScreen';
import { PrimaryButton } from '../../../components/PrimaryButton';
import { TextField } from '../../../components/TextField';
import { TextLink } from '../../../components/TextLink';
import type { AuthScreenProps } from '../../../navigation/types';
import { useAppTheme } from '../../../theme/useAppTheme';
import { useRegisterMutation } from '../authApi';
import { getAuthErrorMessage } from '../authErrors';
import { AuthBrand } from '../components/AuthBrand';
import { registerSchema, type RegisterForm } from '../validation';
import { makeAuthScreenStyles } from './authScreenStyles';

type FieldConfig = {
  name: keyof RegisterForm;
  label: string;
  inputProps: TextInputProps;
};

const FIELDS: FieldConfig[] = [
  { name: 'firstName', label: 'First name', inputProps: { autoComplete: 'given-name', textContentType: 'givenName' } },
  { name: 'lastName', label: 'Last name', inputProps: { autoComplete: 'family-name', textContentType: 'familyName' } },
  {
    name: 'email',
    label: 'Email',
    inputProps: { autoCapitalize: 'none', autoComplete: 'email', keyboardType: 'email-address', textContentType: 'emailAddress' },
  },
  {
    name: 'username',
    label: 'Username',
    inputProps: { autoCapitalize: 'none', autoCorrect: false, autoComplete: 'username-new', textContentType: 'username' },
  },
  {
    name: 'password',
    label: 'Password',
    inputProps: { secureTextEntry: true, autoCapitalize: 'none', autoComplete: 'new-password', textContentType: 'newPassword' },
  },
  {
    name: 'confirmPassword',
    label: 'Confirm password',
    inputProps: { secureTextEntry: true, autoCapitalize: 'none', autoComplete: 'new-password', textContentType: 'newPassword' },
  },
];

export function RegisterScreen({ navigation }: AuthScreenProps<'Register'>) {
  const theme = useAppTheme();
  const styles = useMemo(() => makeAuthScreenStyles(theme), [theme]);
  const [register, { isLoading }] = useRegisterMutation();
  const [formError, setFormError] = useState<string | null>(null);

  const { control, handleSubmit } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { firstName: '', lastName: '', email: '', username: '', password: '', confirmPassword: '' },
    mode: 'onTouched',
  });

  const onSubmit = handleSubmit(async ({ confirmPassword: _confirmPassword, ...newUser }) => {
    setFormError(null);
    try {
      await register(newUser).unwrap();
      Alert.alert('Welcome!', "Account created. DummyJSON doesn't store new users, so sign in with the demo account.");
      navigation.navigate('Login');
    } catch (error) {
      setFormError(getAuthErrorMessage(error, 'Could not create your account. Please try again.'));
    }
  });

  return (
    <FormScreen>
      <AuthBrand tagline="Create your account" />

      <Card style={styles.card}>
        <Text style={styles.cardTitle} accessibilityRole="header">
          Create an account
        </Text>
        <Text style={styles.cardSubtitle}>Join ReadList to save your favourite books</Text>

        {formError ? (
          <Text style={styles.formError} accessibilityRole="alert" testID="register-error">
            {formError}
          </Text>
        ) : null}

        {FIELDS.map(({ name, label, inputProps }) => (
          <Controller
            key={name}
            control={control}
            name={name}
            render={({ field: { value, onChange, onBlur }, fieldState: { error } }) => (
              <TextField
                {...inputProps}
                label={label}
                testID={`register-${name}`}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={error?.message}
              />
            )}
          />
        ))}

        <PrimaryButton title="Create account" onPress={onSubmit} loading={isLoading} testID="register-submit" />
      </Card>

      <View style={styles.links}>
        <TextLink title="Already have an account? Sign in" onPress={() => navigation.navigate('Login')} testID="go-to-login" />
      </View>
    </FormScreen>
  );
}
